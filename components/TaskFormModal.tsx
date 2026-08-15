"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { ModalShell, inputStyle, btnStyle } from "./Bits";
import { ClassRow } from "@/lib/types";

export type NewAssignment = {
  title: string;
  class_id: string | null;
  due_date: string;
};

export default function TaskFormModal({
  classes,
  onClose,
  onSubmit,
}: {
  classes: ClassRow[];
  onClose: () => void;
  onSubmit: (a: NewAssignment) => void;
}) {
  const [title, setTitle] = useState("");
  const [classId, setClassId] = useState("");
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [error, setError] = useState("");

  function submit() {
    if (!title.trim()) {
      setError("Enter an assignment title.");
      return;
    }
    if (!dueDate) {
      setError("Pick a due date.");
      return;
    }
    onSubmit({ title: title.trim(), class_id: classId || null, due_date: dueDate });
  }

  return (
    <ModalShell title="Add assignment" onClose={onClose}>
      <label style={{ fontSize: 12, color: "rgba(237,234,224,0.6)" }}>
        Title
        <input
          style={inputStyle}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError("");
          }}
          placeholder="Problem set 3"
        />
      </label>
      <label style={{ fontSize: 12, color: "rgba(237,234,224,0.6)", display: "block", marginTop: 10 }}>
        Class (optional)
        <select style={inputStyle} value={classId} onChange={(e) => setClassId(e.target.value)}>
          <option value="">No class</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label style={{ fontSize: 12, color: "rgba(237,234,224,0.6)", display: "block", marginTop: 10 }}>
        Due date
        <input
          type="date"
          style={inputStyle}
          value={dueDate}
          onChange={(e) => {
            setDueDate(e.target.value);
            setError("");
          }}
        />
      </label>
      {error && <div style={{ color: "#D8836A", fontSize: 12, marginTop: 8 }}>{error}</div>}
      <button onClick={submit} style={{ ...btnStyle, width: "100%", justifyContent: "center", marginTop: 16 }}>
        <Plus size={14} /> Add assignment
      </button>
    </ModalShell>
  );
}
