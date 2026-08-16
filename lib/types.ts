export type ClassRow = {
  id: string;
  user_id: string;
  name: string;
  day: number; // 0 = Mon ... 5 = Sat
  start_time: string; // "HH:MM:SS"
  end_time: string;
  location: string | null;
  color: string;
  created_at: string;
};

export type AssignmentRow = {
  id: string;
  user_id: string;
  class_id: string | null;
  title: string;
  due_date: string; // "YYYY-MM-DD"
  status: "todo" | "done";
  created_at: string;
};

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const COLORS = [
  { name: "chalk yellow", hex: "#E8C468" },
  { name: "sage", hex: "#8FB88A" },
  { name: "dusty blue", hex: "#7FA6C4" },
  { name: "coral", hex: "#D8836A" },
  { name: "lilac", hex: "#B39DDB" },
];

export function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function fmtTime(t: string): string {
  const [h, m] = t.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

export function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dateStr + "T00:00:00");
  return Math.round((due.getTime() - today.getTime()) / 86400000);
}