"use client";

import { Fragment } from "react";
import { Plus, Upload } from "lucide-react";
import { EmptyState, btnStyle } from "./Bits";
import { ClassRow, DAYS, fmtTime, timeToMinutes } from "@/lib/types";

const HOURS = Array.from({ length: 13 }, (_, i) => i + 7); // 7am - 7pm

export default function ScheduleView({
  classes,
  onAdd,
  onImport,
  onRemove,
}: {
  classes: ClassRow[];
  onAdd: () => void;
  onImport: () => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginBottom: 12 }}>
        <button onClick={onImport} style={btnStyle}>
          <Upload size={14} /> Import from PDF
        </button>
        <button onClick={onAdd} style={btnStyle}>
          <Plus size={14} /> Add class
        </button>
      </div>
      {classes.length === 0 ? (
        <EmptyState text="No classes added yet. Add your first one." />
      ) : (
        <div className="cb-scroll" style={{ overflowX: "auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: `50px repeat(${DAYS.length}, minmax(90px, 1fr))`, minWidth: 620 }}>
            <div />
            {DAYS.map((d) => (
              <div key={d} className="cb-mono" style={{ fontSize: 12, textAlign: "center", padding: "4px 0", color: "rgba(237,234,224,0.6)" }}>
                {d}
              </div>
            ))}
            {HOURS.map((h) => (
              <Fragment key={h}>
                <div className="cb-mono" style={{ fontSize: 10, color: "rgba(237,234,224,0.35)", textAlign: "right", paddingRight: 6, paddingTop: 2 }}>
                  {h}:00
                </div>
                {DAYS.map((_, di) => {
                  const c = classes.find((cl) => cl.day === di && Math.floor(timeToMinutes(cl.start_time) / 60) === h);
                  return (
                    <div key={di + "-" + h} style={{ borderTop: "1px solid rgba(237,234,224,0.08)", minHeight: 40, position: "relative" }}>
                      {c && (
                        <div
                          onClick={() => onRemove(c.id)}
                          title="Click to remove"
                          style={{
                            background: c.color,
                            borderRadius: 6,
                            padding: "4px 6px",
                            fontSize: 10.5,
                            color: "#1F2E24",
                            fontWeight: 500,
                            cursor: "pointer",
                            lineHeight: 1.3,
                          }}
                        >
                          {c.name}
                          <div style={{ opacity: 0.7 }}>{fmtTime(c.start_time)}</div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </Fragment>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}