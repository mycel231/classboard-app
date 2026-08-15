"use client";

import { MapPin } from "lucide-react";
import { Card, EmptyState } from "./Bits";
import AssignmentRow from "./AssignmentRow";
import { ClassRow, AssignmentRow as AssignmentRowType, fmtTime } from "@/lib/types";

export default function TodayView({
  classes,
  assignments,
  onToggle,
}: {
  classes: ClassRow[];
  assignments: (AssignmentRowType & { className?: string })[];
  onToggle: (id: string) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h2 style={{ fontSize: 13, color: "rgba(237,234,224,0.5)", marginBottom: 10, letterSpacing: 0.5 }}>CLASSES TODAY</h2>
        {classes.length === 0 ? (
          <EmptyState text="No classes on today's schedule." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {classes.map((c) => (
              <Card key={c.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 4, alignSelf: "stretch", background: c.color, borderRadius: 2 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 500 }}>{c.name}</div>
                  {c.location && (
                    <div style={{ fontSize: 12, color: "rgba(237,234,224,0.5)", display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
                      <MapPin size={11} /> {c.location}
                    </div>
                  )}
                </div>
                <div className="cb-mono" style={{ fontSize: 12, color: "rgba(237,234,224,0.7)", textAlign: "right" }}>
                  {fmtTime(c.start_time)}
                  <br />
                  {fmtTime(c.end_time)}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 style={{ fontSize: 13, color: "rgba(237,234,224,0.5)", marginBottom: 10, letterSpacing: 0.5 }}>DUE THIS WEEK</h2>
        {assignments.length === 0 ? (
          <EmptyState text="Nothing due in the next 7 days." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {assignments.map((a) => (
              <AssignmentRow key={a.id} a={a} onToggle={onToggle} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
