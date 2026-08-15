import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "classboard",
  description: "Class schedule and assignment tracker",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "'Inter', sans-serif", background: "#1F2E24", minHeight: "100vh", color: "#EDEAE0" }}>
        {children}
      </body>
    </html>
  );
}
