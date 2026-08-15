"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { ModalShell, inputStyle, btnStyle } from "./Bits";
import { COLORS, DAYS, timeToMinutes } from "@/lib/types";

export type NewClass = {
  name: string;
  day: number;
  start_time: string;
  end_time: string;
  location: string;
  color: string;
};

export default function ClassFormModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (c: NewClass) => void }) {
  const [name, setName] = useState("");
  const [day, setDay] = useState(0);
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("10:00");
  const [location, setLocation] = useState("");
  const [color, setColor] = useState(COLORS[0].hex);
  const [error, setError] = useState("");

  function submit() {
    if (!name.trim()) {
      setError("Enter a class name.");
      return;
    }
    if (timeToMinutes(end) <= timeToMinutes(start)) {
      setError("End time must be after start time.");
      return;
    }
    onSubmit({ name: name.trim(), day: Number(day), start_time: start, end_time: end, location: location.trim(), color });
  }

  return (
    <ModalShell title="Add class" onClose={onClose}>
      <label style={{ fontSize: 12, color: "rgba(237,234,224,0.6)" }}>
        Name
        <input
          style={inputStyle}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError("");
          }}
          placeholder="Data structures"
        />
      </label>
      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <label style={{ fontSize: 12, color: "rgba(237,234,224,0.6)", flex: 1 }}>
          Day
          <select style={inputStyle} value={day} onChange={(e) => setDay(Number(e.target.value))}>
            {DAYS.map((d, i) => (
              <option key={d} value={i}>
                {d}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <label style={{ fontSize: 12, color: "rgba(237,234,224,0.6)", flex: 1 }}>
          Start
          <input type="time" style={inputStyle} value={start} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label style={{ fontSize: 12, color: "rgba(237,234,224,0.6)", flex: 1 }}>
          End
          <input type="time" style={inputStyle} value={end} onChange={(e) => setEnd(e.target.value)} />
        </label>
      </div>
      <label style={{ fontSize: 12, color: "rgba(237,234,224,0.6)", display: "block", marginTop: 10 }}>
        Location (optional)
        <input style={inputStyle} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Room 204" />
      </label>
      <div style={{ marginTop: 10 }}>
        <div style={{ fontSize: 12, color: "rgba(237,234,224,0.6)", marginBottom: 6 }}>Color</div>
        <div style={{ display: "flex", gap: 8 }}>
          {COLORS.map((c) => (
            <button
              key={c.hex}
              onClick={() => setColor(c.hex)}
              aria-label={c.name}
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                background: c.hex,
                border: color === c.hex ? "2px solid #EDEAE0" : "2px solid transparent",
                cursor: "pointer",
              }}
            />
          ))}
        </div>
      </div>
      {error && <div style={{ color: "#D8836A", fontSize: 12, marginTop: 8 }}>{error}</div>}
      <button onClick={submit} style={{ ...btnStyle, width: "100%", justifyContent: "center", marginTop: 16 }}>
        <Plus size={14} /> Add class
      </button>
    </ModalShell>
  );
}
