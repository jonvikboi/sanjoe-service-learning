"use client";

import { useState, type FormEvent, type KeyboardEvent, type MouseEvent } from "react";
import { CalendarDays } from "lucide-react";
import { createStudyPlan, type StudyPlan, type StudySubject } from "@/lib/ai/study-planner";

const newSubject = (id: number): StudySubject => ({ id, name: "", exam: "", minutes: 90, priority: 2, difficulty: 2 });
const field = "mt-1 w-full rounded-lg border border-[#E6D9D4] bg-white px-3 py-2 text-[#1F2328]";
const dateField = field + " relative cursor-pointer pr-8 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:[background-position:right_0.75rem_center] [&::-webkit-calendar-picker-indicator]:[background-size:1rem_1rem]";
const button = "rounded-lg border border-[#E6D9D4] bg-white px-4 py-2 text-sm font-medium text-[#12324D] hover:bg-[#FAF7F3] disabled:opacity-50";
const levels = [1, 2, 3];

function showDatePicker(input: HTMLInputElement): boolean {
  if (typeof input.showPicker !== "function") return false;
  try {
    input.showPicker();
    return true;
  } catch {
    // Some browsers or embedded contexts cannot open it programmatically.
    // Leave the native indicator and keyboard editing available.
    return false;
  }
}

function openDatePickerOnClick(event: MouseEvent<HTMLInputElement>) {
  if (showDatePicker(event.currentTarget)) event.preventDefault();
}

function openDatePickerOnKey(event: KeyboardEvent<HTMLInputElement>) {
  if (event.altKey && event.key === "ArrowDown" && showDatePicker(event.currentTarget)) {
    event.preventDefault();
  }
}
function today() {
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

export function StudyPlanner() {
  const [nextId, setNextId] = useState(2);
  const [start, setStart] = useState("");
  const [capacity, setCapacity] = useState(60);
  const [subjects, setSubjects] = useState<StudySubject[]>([newSubject(1)]);
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [error, setError] = useState("");

  function resetResults() { setPlan(null); setDone({}); setError(""); }
  function change(id: number, patch: Partial<StudySubject>) {
    setSubjects((rows) => rows.map((subject) => subject.id === id ? { ...subject, ...patch } : subject));
    resetResults();
  }
  function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    resetResults();
    try { setPlan(createStudyPlan(start || today(), capacity, subjects)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not generate a plan."); }
  }

  const completed = plan?.blocks.filter((block) => done[block.id]).length ?? 0;
  return <section aria-labelledby="planner-title" className="space-y-6 text-[#1F2328]">
    <header className="rounded-2xl bg-[#FAF7F3] p-6">
      <div className="flex items-center gap-2 text-sm font-semibold text-[#2C5D7D]"><CalendarDays size={18} aria-hidden /> Time management</div>
      <h1 id="planner-title" className="mt-2 text-3xl font-bold text-[#12324D]">Study Planner</h1>
      <p className="mt-2">Build a daily revision checklist from your exam dates and available time.</p>
      <p className="mt-1 text-sm text-[#2C5D7D]">Local preview: nothing is sent to AI or saved after you leave. Use Print to keep a copy.</p>
    </header>
    <form onSubmit={generate} className="space-y-4 rounded-2xl border border-[#E6D9D4] bg-white p-5 print:hidden">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">Start date (leave blank for today)<input className={dateField} type="date" onClick={openDatePickerOnClick} onKeyDown={openDatePickerOnKey} value={start} onChange={(e) => { setStart(e.target.value); resetResults(); }} /></label>
        <label className="text-sm font-medium">Available minutes per day<input className={field} type="number" min={15} max={480} required value={capacity || ""} onChange={(e) => { setCapacity(Number(e.target.value)); resetResults(); }} /></label>
      </div>
      {subjects.map((subject, index) => <fieldset key={subject.id} className="rounded-xl border border-[#E6D9D4] p-4">
        <legend className="px-2 font-semibold text-[#12324D]">Subject {index + 1}</legend>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <label className="text-sm">Name<input className={field} value={subject.name} required maxLength={50} onChange={(e) => change(subject.id, { name: e.target.value })} /></label>
          <label className="text-sm">Exam date<input className={dateField} type="date" onClick={openDatePickerOnClick} onKeyDown={openDatePickerOnKey} value={subject.exam} required onChange={(e) => change(subject.id, { exam: e.target.value })} /></label>
          <label className="text-sm">Total minutes to prepare<input className={field} type="number" min={15} max={3600} required value={subject.minutes || ""} onChange={(e) => change(subject.id, { minutes: Number(e.target.value) })} /></label>
          <label className="text-sm">Priority<select className={field} value={subject.priority} onChange={(e) => change(subject.id, { priority: Number(e.target.value) })}>{levels.map((v) => <option key={v} value={v}>{["Low", "Normal", "High"][v - 1]}</option>)}</select></label>
          <label className="text-sm">Difficulty<select className={field} value={subject.difficulty} onChange={(e) => change(subject.id, { difficulty: Number(e.target.value) })}>{levels.map((v) => <option key={v} value={v}>{["Easy", "Moderate", "Hard"][v - 1]}</option>)}</select></label>
        </div>
        {subjects.length > 1 && <button className={button + " mt-3"} type="button" aria-label={"Remove subject " + (index + 1)} onClick={() => { setSubjects((rows) => rows.filter((row) => row.id !== subject.id)); resetResults(); }}>Remove</button>}
      </fieldset>)}
      <p className="text-sm text-[#2C5D7D]">Earlier exams come first. For exams on the same day, priority and then difficulty decide the order. No sessions are scheduled on or after the subject’s exam date.</p>
      {error && <p role="alert" className="font-medium text-[#9C382D]">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button className={button} type="button" disabled={subjects.length >= 12} onClick={() => { setSubjects((rows) => [...rows, newSubject(nextId)]); setNextId(nextId + 1); resetResults(); }}>Add subject</button>
        <button className="rounded-lg bg-[#12324D] px-4 py-2 font-medium text-white hover:bg-[#2C5D7D]" type="submit">Generate plan</button>
      </div>
    </form>
    {plan && <section aria-labelledby="revision-sessions" className="rounded-2xl border border-[#E6D9D4] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="revision-sessions" className="text-xl font-bold text-[#12324D]">Revision checklist</h2>
        <button className={button + " print:hidden"} type="button" onClick={() => window.print()}>Print or save as PDF</button>
      </div>
      <p aria-live="polite" className="mt-2 text-sm">{completed} of {plan.blocks.length} sessions completed</p>
      {plan.shortfalls.length > 0 && <div className="mt-4 rounded-lg bg-[#FAF7F3] p-3"><h3 className="font-semibold">Not enough time before the exam</h3><ul className="list-inside list-disc">{plan.shortfalls.map((subject) => <li key={subject.name}>{subject.name}: {subject.minutes} minutes unscheduled</li>)}</ul></div>}
      <ul className="mt-4 divide-y divide-[#E6D9D4]">
        {plan.blocks.map((block) => <li key={block.id} className="py-2"><label className="flex items-center gap-3"><input type="checkbox" checked={!!done[block.id]} onChange={(e) => { const checked = e.target.checked; setDone((current) => ({ ...current, [block.id]: checked })); }} /><time dateTime={block.date}>{block.date}</time><span className="font-medium">{block.subject}</span><span>{block.minutes} min</span></label></li>)}
      </ul>
    </section>}
  </section>;
}
