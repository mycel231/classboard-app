"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Mail } from "lucide-react";

export default function AuthGate() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendLink() {
    if (!email.trim() || !email.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: typeof window !== "undefined" ? window.location.origin : undefined },
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setSent(true);
  }

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", padding: 20 }}>
      <div style={{ width: 340, maxWidth: "100%", background: "#28392D", border: "1px solid rgba(237,234,224,0.12)", borderRadius: 12, padding: 24 }}>
        <h1 className="cb-font chalk-underline" style={{ fontSize: 24, fontWeight: 600, marginBottom: 20 }}>
          classboard
        </h1>
        {sent ? (
          <p style={{ fontSize: 14, color: "rgba(237,234,224,0.8)", lineHeight: 1.6 }}>
            Check <strong>{email}</strong> for a sign-in link.
          </p>
        ) : (
          <>
            <p style={{ fontSize: 13, color: "rgba(237,234,224,0.6)", marginBottom: 14 }}>
              Sign in with your email. No password needed.
            </p>
            <label style={{ fontSize: 12, color: "rgba(237,234,224,0.6)" }}>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="you@school.edu"
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  borderRadius: 6,
                  border: "1px solid rgba(237,234,224,0.2)",
                  background: "#1F2E24",
                  color: "#EDEAE0",
                  fontSize: 13,
                  marginTop: 4,
                  boxSizing: "border-box",
                }}
              />
            </label>
            {error && <div style={{ color: "#D8836A", fontSize: 12, marginTop: 8 }}>{error}</div>}
            <button
              onClick={sendLink}
              disabled={loading}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                width: "100%",
                padding: "9px 12px",
                background: "rgba(232,196,104,0.12)",
                border: "1px solid rgba(232,196,104,0.4)",
                borderRadius: 8,
                color: "#E8C468",
                fontSize: 13,
                fontWeight: 500,
                cursor: loading ? "default" : "pointer",
                marginTop: 16,
                opacity: loading ? 0.6 : 1,
              }}
            >
              <Mail size={14} /> {loading ? "Sending..." : "Send sign-in link"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
