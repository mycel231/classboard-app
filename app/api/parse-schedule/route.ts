import { NextRequest, NextResponse } from "next/server";
// pdf-parse ships as CommonJS; import the lib entrypoint directly to avoid its
// debug-mode index.js which tries to read a test file on load.
import pdfParse from "pdf-parse/lib/pdf-parse.js";

export const runtime = "nodejs";

type ParsedClass = {
  name: string;
  day: number;
  start_time: string;
  end_time: string;
  location: string | null;
};

const DAY_NAME_MAP: Record<string, number> = {
  M: 0,
  MON: 0,
  T: 1,
  TUE: 1,
  TUES: 1,
  W: 2,
  WED: 2,
  TH: 3,
  THU: 3,
  THUR: 3,
  THURS: 3,
  F: 4,
  FRI: 4,
  S: 5,
  SAT: 5,
  SU: 6,
  SUN: 6,
};

// Nationally standardized Philippine gen-ed / NSTP codes, so we can show a real title
// instead of the fused, unspaced text the PDF extraction gives us.
const KNOWN_SUBJECTS: [string, string][] = [
  ["GEC-RPH", "Readings in Philippine History"],
  ["GEC-MMW", "Mathematics in the Modern World"],
  ["GEE-TEM", "The Entrepreneurial Mind"],
  ["GEC-STS", "Science, Technology and Society"],
  ["GEC-UTS", "Understanding the Self"],
  ["GEC-PCOM", "Purposive Communication"],
  ["GEC-ETHICS", "Ethics"],
  ["GEC-ART", "Art Appreciation"],
  ["PATHFIT", "Physical Activities Towards Health and Fitness"],
  ["NSTP", "National Service Training Program"],
].sort((a, b) => b[0].length - a[0].length);

function titleCase(str: string): string {
  return str
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\(lec\)/i, "(Lec)")
    .replace(/\(lab\)/i, "(Lab)");
}

// The PDF fuses SECTION+SUBJECT+DESCRIPTION with no spaces at cell boundaries.
// Recover a readable "CODE - Title" from that blob.
function cleanName(raw: string): string {
  const sectionMatch = raw.match(/^([A-Z]{1,5}\d{1,4})/);
  let rest = (sectionMatch ? raw.slice(sectionMatch[0].length) : raw).trim();
  if (!rest) return raw.trim();

  for (const [code, title] of KNOWN_SUBJECTS) {
    if (rest.toUpperCase().startsWith(code)) {
      const tail = rest.slice(code.length);
      const numMatch = tail.match(/^\s*(\d+)/);
      const suffix = numMatch ? ` ${numMatch[1]}` : "";
      return `${code}${suffix} - ${title}${suffix}`;
    }
  }

  // Fallback: split at the first digit that's immediately followed by a real word,
  // e.g. "CC 111INTRODUCTION TO COMPUTING" -> "CC 111" / "INTRODUCTION TO COMPUTING".
  const splitMatch = rest.match(/^(.*?\d)([A-Z][A-Za-z]+.*)$/);
  if (splitMatch) {
    const [, code, desc] = splitMatch;
    return `${code.trim()} - ${titleCase(desc.trim())}`;
  }

  return titleCase(rest);
}

// Checked longest-first so "T/TH" isn't mistaken for a bare "T".
const DAY_SUFFIXES = ["T/TH", "M/T", "W/F", "SAT", "SUN", "MON", "TUE", "WED", "THU", "FRI", "TH", "M", "T", "W", "F"].sort(
  (a, b) => b.length - a.length
);

const STOP_KEYWORDS_RE =
  /^(Total Units|CERTIFICATE|1st Semester|FEE$|AMOUNT|Tuition|.*Fee$|Total Charges|ID Number|Registrar|Assessment|Student Signature|SECTION|DESCRIPTION|Cebu Technological|BSIT_|Felicidad)/i;

function parseDayField(field: string): number[] | null {
  const pieces = field.split("/").map((p) => p.trim().toUpperCase()).filter(Boolean);
  if (pieces.length === 0) return null;
  const days: number[] = [];
  for (const piece of pieces) {
    const val = DAY_NAME_MAP[piece];
    if (val === undefined) return null;
    days.push(val);
  }
  return days;
}

// Splits a no-space chunk like "9-12nnSat" into its time part and day-code suffix.
function splitTimeAndDay(chunk: string): { time: string; dayToken: string } | null {
  const upper = chunk.toUpperCase();
  for (const cand of DAY_SUFFIXES) {
    if (upper.endsWith(cand)) {
      return { time: chunk.slice(0, chunk.length - cand.length), dayToken: chunk.slice(chunk.length - cand.length) };
    }
  }
  return null;
}

function to24(hour: number, minute: number, meridiem: "AM" | "PM"): string {
  let h = hour;
  if (meridiem === "PM" && h < 12) h += 12;
  if (meridiem === "AM" && h === 12) h = 0;
  return `${String(h).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

// Parses one time sub-range like "6:30-9:30pm", "9-12nn", "7-9pm", or a truncated "4:30-6:3".
function parseTimeSubRange(raw: string): { start: string; end: string } | null {
  const isNoonEnd = /\d\s*nn/i.test(raw);
  const cleaned = raw.replace(/nn/gi, "PM");
  const m = cleaned.match(/^(\d{1,2})(?::(\d{1,2}))?\s*([AaPp][Mm])?\s*-\s*(\d{1,2})(?::(\d{1,2}))?\s*([AaPp][Mm])?$/);
  if (!m) return null;

  const [, shRaw, smRaw, sMerRaw, ehRaw, emRaw, eMerRaw] = m;
  const startHour = Number(shRaw);
  const endHour = Number(ehRaw);
  // A truncated single-digit minute (e.g. "6:3") almost always dropped its trailing zero.
  const startMin = smRaw ? (smRaw.length === 1 ? Number(smRaw) * 10 : Number(smRaw)) : 0;
  const endMin = emRaw ? (emRaw.length === 1 ? Number(emRaw) * 10 : Number(emRaw)) : 0;

  let startMer = sMerRaw?.toUpperCase() as "AM" | "PM" | undefined;
  let endMer = eMerRaw?.toUpperCase() as "AM" | "PM" | undefined;

  if (!endMer) endMer = startMer || "PM";
  if (!startMer) {
    if (isNoonEnd) {
      // "X-12nn" ranges are almost always a morning class ending at noon.
      startMer = startHour === 12 ? "PM" : "AM";
    } else {
      startMer = endMer;
    }
  }

  return {
    start: to24(startHour, startMin, startMer),
    end: to24(endHour, endMin, endMer),
  };
}

function extractClasses(text: string): ParsedClass[] {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const results: ParsedClass[] = [];
  const usedAsRoom = new Set<number>();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const unitMatch = line.match(/\d+\.\d{2}/);
    if (!unitMatch || unitMatch.index === undefined) continue;

    let before = line.slice(0, unitMatch.index).trim();
    const afterUnit = line.slice(unitMatch.index + unitMatch[0].length).trim();
    if (!afterUnit) continue;

    const split = splitTimeAndDay(afterUnit);
    if (!split) continue;

    const days = parseDayField(split.dayToken);
    if (!days || days.length === 0) continue;

    const timeSubRanges = split.time
      .split("/")
      .map(parseTimeSubRange)
      .filter((r): r is { start: string; end: string } => r !== null);
    if (timeSubRanges.length === 0) continue;

    // If the description wrapped onto earlier lines (no unit on those lines), stitch them back in,
    // stopping at anything already claimed as a previous row's room.
    if (!before) {
      const collected: string[] = [];
      for (let j = i - 1; j >= 0 && j >= i - 5; j--) {
        const candidate = lines[j];
        if (/\d+\.\d{2}/.test(candidate) || usedAsRoom.has(j)) break;
        collected.push(candidate);
      }
      before = collected.reverse().join(" ").trim();
    }
    const name = cleanName(before) || "Untitled class";

    // Room usually sits 1-2 lines below; skip stray short artifacts from PDF wrapping.
    let room: string | null = null;
    for (let j = i + 1; j < Math.min(i + 4, lines.length); j++) {
      const candidate = lines[j];
      if (candidate.length <= 2) continue;
      if (/\d+\.\d{2}/.test(candidate)) break;
      if (STOP_KEYWORDS_RE.test(candidate)) break;
      room = candidate;
      usedAsRoom.add(j);
      break;
    }

    days.forEach((day, idx) => {
      const range = timeSubRanges[idx] ?? timeSubRanges[timeSubRanges.length - 1];
      results.push({ name, day, start_time: range.start, end_time: range.end, location: room });
    });
  }

  return results;
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  }

  let text: string;
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const parsed = await pdfParse(buffer);
    text = parsed.text.trim();
  } catch {
    return NextResponse.json(
      { error: "Couldn't read that PDF. Make sure it's not a scanned image without selectable text." },
      { status: 400 }
    );
  }

  if (!text) {
    return NextResponse.json({ error: "No readable text found in that PDF." }, { status: 400 });
  }

  const classes = extractClasses(text);

  if (classes.length === 0) {
    return NextResponse.json(
      {
        error: "Couldn't find any recognizable class rows in that PDF. You can add classes manually instead.",
        debugText: text.slice(0, 4000),
      },
      { status: 422 }
    );
  }

  return NextResponse.json({ classes });
}