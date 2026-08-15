"use client";

import { Check, Trash2 } from "lucide-react";
import { Card } from "./Bits";
import { daysUntil, AssignmentRow as AssignmentRowType } from "@/lib/types";

type Props = {
  a: AssignmentRowType & { className?: string };
  onToggle: (id: string) => void;
  onRemove?: (id: string) => void;
};

export default function AssignmentRow({ a, onToggle, onRemove }: Props) {
  const d = daysUntil(a.due_date);
  const overdue = d < 0 && a.status !== "done";
  const dueLabel =
    a.status === "done"
      ? "done"
      : overdue
      ? `${Math.abs(d)}d overdue`
      : d === 0
      ? "due today"
      : d === 1
      ? "due tomorrow"
      : `in ${d}d`;

  return (
    <Card style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <button
        onClick={() => onToggle(a.id)}
        aria-label={a.status === "done" ? "Mark as not done" : "Mark as done"}
        style={{
          width: 20,
          height: 20,
          borderRadius: 5,
          border: `1.5px solid ${a.status === "done" ? "#8FB88A" : "rgba(237,234,224,0.35)"}`,
          background: a.status === "done" ? "#8FB88A" : "transparent",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          cursor: "pointer",
        }}
      >
        {a.status === "done" && <Check size={13} color="#1F2E24" />}
      </button>
      <div style={{ flex: 1, textDecoration: a.status === "done" ? "line-through" : "none", opacity: a.status === "done" ? 0.5 : 1 }}>
        <div style={{ fontSize: 14 }}>{a.title}</div>
        {a.className && <div style={{ fontSize: 12, color: "rgba(237,234,224,0.5)" }}>{a.className}</div>}
      </div>
      <span
        className="cb-mono"
        style={{
          fontSize: 11,
          padding: "3px 8px",
          borderRadius: 20,
          background: overdue ? "rgba(216,131,106,0.2)" : "rgba(232,196,104,0.15)",
          color: overdue ? "#D8836A" : "#E8C468",
          whiteSpace: "nowrap",
        }}
      >
        {dueLabel}
      </span>
      {onRemove && (
        <button onClick={() => onRemove(a.id)} aria-label="Delete" style={{ background: "none", border: "none", color: "rgba(237,234,224,0.3)", cursor: "pointer" }}>
          <Trash2 size={14} />
        </button>
      )}
    </Card>
  );
}
