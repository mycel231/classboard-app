"use client";

import { CSSProperties, ReactNode } from "react";
import { X } from "lucide-react";

export function Card({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        background: "#28392D",
        border: "1px solid rgba(237,234,224,0.1)",
        borderRadius: 10,
        padding: "14px 16px",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div style={{ padding: "28px 16px", textAlign: "center", color: "rgba(237,234,224,0.4)", fontSize: 13 }}>
      {text}
    </div>
  );
}

export const btnStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  padding: "7px 12px",
  background: "rgba(232,196,104,0.12)",
  border: "1px solid rgba(232,196,104,0.4)",
  borderRadius: 8,
  color: "#E8C468",
  fontSize: 13,
  fontWeight: 500,
  cursor: "pointer",
};

export const inputStyle: CSSProperties = {
  width: "100%",
  padding: "8px 10px",
  borderRadius: 6,
  border: "1px solid rgba(237,234,224,0.2)",
  background: "#1F2E24",
  color: "#EDEAE0",
  fontSize: 13,
  marginTop: 4,
  boxSizing: "border-box",
};

export function ModalShell({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 16 }}>
      <div style={{ background: "#28392D", borderRadius: 12, padding: 20, width: 340, maxWidth: "100%", color: "#EDEAE0", border: "1px solid rgba(237,234,224,0.12)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h3 className="cb-font" style={{ fontSize: 17, fontWeight: 600 }}>
            {title}
          </h3>
          <button onClick={onClose} aria-label="Close" style={{ background: "none", border: "none", color: "rgba(237,234,224,0.5)", cursor: "pointer" }}>
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
