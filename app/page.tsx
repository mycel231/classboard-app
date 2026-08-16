"use client";

import { useEffect, useMemo, useState } from "react";
import { Session } from "@supabase/supabase-js";
import { CalendarDays, ListChecks, Sun, LogOut } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { AssignmentRow, ClassRow, daysUntil, timeToMinutes } from "@/lib/types";
import AuthGate from "@/components/AuthGate";
import TodayView from "@/components/TodayView";
import ScheduleView from "@/components/ScheduleView";
import AssignmentsView from "@/components/AssignmentsView";
import ClassFormModal, { NewClass } from "@/components/ClassFormModal";
import TaskFormModal, { NewAssignment } from "@/components/TaskFormModal";
import ImportScheduleModal, { ParsedClass } from "@/components/ImportScheduleModal";

export default function Page() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined) {
    return <div style={{ minHeight: "100vh" }} />;
  }
  if (!session) {
    return <AuthGate />;
  }
  return <ClassBoard />;
}

function ClassBoard() {
  const [tab, setTab] = useState<"today" | "schedule" | "assignments">("today");
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showClassForm, setShowClassForm] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showImport, setShowImport] = useState(false);

  async function refresh() {
    const [{ data: c }, { data: a }] = await Promise.all([
      supabase.from("classes").select("*").order("day").order("start_time"),
      supabase.from("assignments").select("*").order("due_date"),
    ]);
    setClasses((c as ClassRow[]) ?? []);
    setAssignments((a as AssignmentRow[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  const todayIdx = (new Date().getDay() + 6) % 7; // Mon=0 ... Sun=6

  const todayClasses = useMemo(
    () => classes.filter((c) => c.day === todayIdx).sort((a, b) => timeToMinutes(a.start_time) - timeToMinutes(b.start_time)),
    [classes, todayIdx]
  );

  const classById = (id: string | null) => classes.find((c) => c.id === id);

  const withClassName = (a: AssignmentRow) => ({ ...a, className: classById(a.class_id)?.name });

  const sortedAssignments = useMemo(() => [...assignments].sort((a, b) => a.due_date.localeCompare(b.due_date)).map(withClassName), [assignments, classes]);

  const upcoming = sortedAssignments.filter((a) => a.status !== "done" && daysUntil(a.due_date) <= 7);

  async function addClass(cls: NewClass) {
    const { error } = await supabase.from("classes").insert({
      name: cls.name,
      day: cls.day,
      start_time: cls.start_time,
      end_time: cls.end_time,
      location: cls.location || null,
      color: cls.color,
    });
    if (!error) {
      setShowClassForm(false);
      refresh();
    }
  }

  async function removeClass(id: string) {
    await supabase.from("classes").delete().eq("id", id);
    refresh();
  }

  async function importClasses(classes: (ParsedClass & { color: string })[]) {
    const rows = classes.map((c) => ({
      name: c.name,
      day: c.day,
      start_time: c.start_time,
      end_time: c.end_time,
      location: c.location,
      color: c.color,
    }));
    const { error } = await supabase.from("classes").insert(rows);
    if (!error) {
      setShowImport(false);
      refresh();
    }
  }

  async function addAssignment(a: NewAssignment) {
    const { error } = await supabase.from("assignments").insert({
      title: a.title,
      class_id: a.class_id,
      due_date: a.due_date,
      status: "todo",
    });
    if (!error) {
      setShowTaskForm(false);
      refresh();
    }
  }

  async function toggleAssignment(id: string) {
    const current = assignments.find((a) => a.id === id);
    if (!current) return;
    const nextStatus = current.status === "done" ? "todo" : "done";
    setAssignments((prev) => prev.map((a) => (a.id === id ? { ...a, status: nextStatus } : a)));
    await supabase.from("assignments").update({ status: nextStatus }).eq("id", id);
  }

  async function removeAssignment(id: string) {
    await supabase.from("assignments").delete().eq("id", id);
    refresh();
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <div style={{ width: "100%" }}>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "28px 20px 60px" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 24 }}>
          <h1 className="cb-font chalk-underline" style={{ fontSize: 26, fontWeight: 600, color: "#EDEAE0" }}>
            classboard
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span className="cb-mono" style={{ fontSize: 12, color: "rgba(237,234,224,0.5)" }}>
              {new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}
            </span>
            <button
              onClick={signOut}
              aria-label="Sign out"
              style={{ background: "none", border: "none", color: "rgba(237,234,224,0.4)", cursor: "pointer", display: "flex" }}
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>

        <div style={{ display: "flex", gap: 6, marginBottom: 24, borderBottom: "1px solid rgba(237,234,224,0.15)" }}>
          {[
            { id: "today" as const, label: "Today", icon: Sun },
            { id: "schedule" as const, label: "Schedule", icon: CalendarDays },
            { id: "assignments" as const, label: "Assignments", icon: ListChecks },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 14px",
                background: "transparent",
                border: "none",
                borderBottom: tab === t.id ? "2px solid #E8C468" : "2px solid transparent",
                color: tab === t.id ? "#E8C468" : "rgba(237,234,224,0.6)",
                fontSize: 14,
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              <t.icon size={15} />
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: "rgba(237,234,224,0.4)", fontSize: 13 }}>Loading...</div>
        ) : (
          <>
            {tab === "today" && <TodayView classes={todayClasses} assignments={upcoming} onToggle={toggleAssignment} />}
            {tab === "schedule" && <ScheduleView classes={classes} onAdd={() => setShowClassForm(true)} onImport={() => setShowImport(true)} onRemove={removeClass} />}
            {tab === "assignments" && (
              <AssignmentsView assignments={sortedAssignments} onAdd={() => setShowTaskForm(true)} onToggle={toggleAssignment} onRemove={removeAssignment} />
            )}
          </>
        )}
      </div>

      {showClassForm && <ClassFormModal onClose={() => setShowClassForm(false)} onSubmit={addClass} />}
      {showTaskForm && <TaskFormModal classes={classes} onClose={() => setShowTaskForm(false)} onSubmit={addAssignment} />}
      {showImport && <ImportScheduleModal onClose={() => setShowImport(false)} onImport={importClasses} />}
    </div>
  );
}