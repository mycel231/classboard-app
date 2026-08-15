"use client";

import { Plus } from "lucide-react";
import { EmptyState, btnStyle } from "./Bits";
import AssignmentRow from "./AssignmentRow";
import { AssignmentRow as AssignmentRowType } from "@/lib/types";

export default function AssignmentsView({
  assignments,
  onAdd,
  onToggle,
  onRemove,
}: {
  assignments: (AssignmentRowType & { className?: string })[];
  onAdd: () => void;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const active = assignments.filter((a) => a.status !== "done");
  const done = assignments.filter((a) => a.status === "done");

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
        <button onClick={onAdd} style={btnStyle}>
          <Plus size={14} /> Add assignment
        </button>
      </div>
      {active.length === 0 && done.length === 0 ? (
        <EmptyState text="No assignments yet. Add your first one." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {active.map((a) => (
            <AssignmentRow key={a.id} a={a} onToggle={onToggle} onRemove={onRemove} />
          ))}
          {done.length > 0 && (
            <>
              <div style={{ fontSize: 12, color: "rgba(237,234,224,0.4)", marginTop: 12, marginBottom: 4 }}>Completed</div>
              {done.map((a) => (
                <AssignmentRow key={a.id} a={a} onToggle={onToggle} onRemove={onRemove} />
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
