"use client";

import { useState } from "react";
import { Upload, Trash2, Check } from "lucide-react";
import { ModalShell, inputStyle, btnStyle } from "./Bits";
import { COLORS, DAYS } from "@/lib/types";

export type ParsedClass = {
  name: string;
  day: number;
  start_time: string;
  end_time: string;
  location: string | null;
};

export default function ImportScheduleModal({
  onClose,
  onImport,
}: {
  onClose: () => void;
  onImport: (classes: (ParsedClass & { color: string })[]) => void;
}) {
  const [stage, setStage] = useState<"upload" | "preview">("upload");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [debugText, setDebugText] = useState("");
  const [parsed, setParsed] = useState<ParsedClass[]>([]);
  const [included, setIncluded] = useState<boolean[]>([]);

  async function handleFile(file: File) {
    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file.");
      return;
    }
    setLoading(true);
    setError("");
    setDebugText("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/parse-schedule", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong parsing that PDF.");
        if (data.debugText) setDebugText(data.debugText);
        setLoading(false);
        return;
      }
      const classes: ParsedClass[] = data.classes || [];
      if (classes.length === 0) {
        setError("No classes could be found in that PDF. You can add them manually instead.");
        setLoading(false);
        return;
      }
      setParsed(classes);
      setIncluded(classes.map(() => true));
      setStage("preview");
    } catch {
      setError("Something went wrong parsing that PDF.");
    }
    setLoading(false);
  }

  function updateField(i: number, field: keyof ParsedClass, value: string | number) {
    setParsed((prev) => prev.map((c, idx) => (idx === i ? { ...c, [field]: value } : c)));
  }

  function removeRow(i: number) {
    setParsed((prev) => prev.filter((_, idx) => idx !== i));
    setIncluded((prev) => prev.filter((_, idx) => idx !== i));
  }

  function confirmImport() {
    const toImport = parsed.filter((_, i) => included[i]).map((c, i) => ({ ...c, color: COLORS[i % COLORS.length].hex }));
    if (toImport.length === 0) {
      setError("Select at least one class to import.");
      return;
    }
    onImport(toImport);
  }

  return (
    <ModalShell title={stage === "upload" ? "Import from PDF" : "Review and confirm"} onClose={onClose}>
      {stage === "upload" && (
        <div>
          <p style={{ fontSize: 13, color: "rgba(237,234,224,0.6)", marginBottom: 14, lineHeight: 1.5 }}>
            Upload your study load PDF. The schedule will be scanned and shown to you for review before anything is added.
          </p>
          <label
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
              padding: "28px 12px",
              border: "1.5px dashed rgba(237,234,224,0.25)",
              borderRadius: 10,
              cursor: "pointer",
              textAlign: "center",
            }}
          >
            <Upload size={22} color="#E8C468" />
            <span style={{ fontSize: 13, color: "rgba(237,234,224,0.7)" }}>{loading ? "Reading your schedule..." : "Click to choose a PDF"}</span>
            <input
              type="file"
              accept="application/pdf"
              disabled={loading}
              style={{ display: "none" }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
          </label>
          {error && <div style={{ color: "#D8836A", fontSize: 12, marginTop: 10 }}>{error}</div>}
          {debugText && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 11, color: "rgba(237,234,224,0.5)", marginBottom: 4 }}>
                Copy this and send it to Claude in chat so the parser can be fixed for your PDF's format:
              </div>
              <pre
                style={{
                  background: "#1F2E24",
                  border: "1px solid rgba(237,234,224,0.15)",
                  borderRadius: 6,
                  padding: 8,
                  fontSize: 10.5,
                  maxHeight: 180,
                  overflow: "auto",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                  color: "rgba(237,234,224,0.7)",
                }}
              >
                {debugText}
              </pre>
            </div>
          )}
        </div>
      )}

      {stage === "preview" && (
        <div>
          <p style={{ fontSize: 12, color: "rgba(237,234,224,0.5)", marginBottom: 10 }}>
            Found {parsed.length} class{parsed.length === 1 ? "" : "es"}. Edit anything that's off, uncheck what you don't want, then confirm.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 320, overflowY: "auto" }}>
            {parsed.map((c, i) => (
              <div key={i} style={{ background: "#1F2E24", borderRadius: 8, padding: 10, opacity: included[i] ? 1 : 0.4 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <input
                    type="checkbox"
                    checked={included[i]}
                    onChange={(e) => setIncluded((prev) => prev.map((v, idx) => (idx === i ? e.target.checked : v)))}
                  />
                  <input
                    style={{ ...inputStyle, margin: 0, fontWeight: 500 }}
                    value={c.name}
                    onChange={(e) => updateField(i, "name", e.target.value)}
                  />
                  <button onClick={() => removeRow(i)} aria-label="Remove" style={{ background: "none", border: "none", color: "rgba(237,234,224,0.3)", cursor: "pointer" }}>
                    <Trash2 size={14} />
                  </button>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <select style={{ ...inputStyle, margin: 0 }} value={c.day} onChange={(e) => updateField(i, "day", Number(e.target.value))}>
                    {DAYS.map((d, di) => (
                      <option key={d} value={di}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <input type="time" style={{ ...inputStyle, margin: 0 }} value={c.start_time} onChange={(e) => updateField(i, "start_time", e.target.value)} />
                  <input type="time" style={{ ...inputStyle, margin: 0 }} value={c.end_time} onChange={(e) => updateField(i, "end_time", e.target.value)} />
                </div>
                <input
                  style={{ ...inputStyle, marginTop: 6 }}
                  value={c.location ?? ""}
                  placeholder="Location"
                  onChange={(e) => updateField(i, "location", e.target.value)}
                />
              </div>
            ))}
          </div>
          {error && <div style={{ color: "#D8836A", fontSize: 12, marginTop: 8 }}>{error}</div>}
          <button onClick={confirmImport} style={{ ...btnStyle, width: "100%", justifyContent: "center", marginTop: 16 }}>
            <Check size={14} /> Add {included.filter(Boolean).length} class{included.filter(Boolean).length === 1 ? "" : "es"}
          </button>
        </div>
      )}
    </ModalShell>
  );
}