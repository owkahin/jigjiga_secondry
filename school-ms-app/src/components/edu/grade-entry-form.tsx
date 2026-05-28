"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { submitGrades } from "@/app/actions";

type Student = { id: string; name: string; score: number };

export function GradeEntryForm({
  classes,
  studentsByClass,
  initialScores,
}: {
  classes: { id: string; name: string }[];
  studentsByClass: Record<string, Student[]>;
  initialScores: Record<string, Record<string, number>>;
}) {
  const router = useRouter();
  const [classId, setClassId] = useState(classes[0]?.id ?? "");
  const [assessment, setAssessment] = useState("Midterm Exam");
  const [scores, setScores] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    const list = studentsByClass[classId] ?? [];
    for (const s of list) {
      init[s.id] = initialScores[classId]?.[s.id] ?? 0;
    }
    return init;
  });
  const [saving, setSaving] = useState(false);

  function onClassChange(id: string) {
    setClassId(id);
    const list = studentsByClass[id] ?? [];
    const next: Record<string, number> = {};
    for (const s of list) {
      next[s.id] = initialScores[id]?.[s.id] ?? 0;
    }
    setScores(next);
  }

  const students = studentsByClass[classId] ?? [];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await submitGrades(
      classId,
      assessment,
      students.map((s) => ({ studentId: s.id, score: Number(scores[s.id]) || 0 }))
    );
    router.push("/grades");
    router.refresh();
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pb-24">
      <div className="edu-card space-y-3 p-4">
        <div>
          <label className="text-xs font-semibold text-slate-500">Subject</label>
          <select
            value={classId}
            onChange={(e) => onClassChange(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">Assessment</label>
          <select
            value={assessment}
            onChange={(e) => setAssessment(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          >
            {["Midterm Exam", "Final Exam", "Quiz 1", "Assignment"].map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        {students.map((s) => (
          <div key={s.id} className="edu-card flex items-center justify-between gap-4 p-4">
            <p className="font-medium text-slate-900">{s.name}</p>
            <input
              type="number"
              min={0}
              max={100}
              value={scores[s.id] ?? 0}
              onChange={(e) =>
                setScores((prev) => ({ ...prev, [s.id]: Number(e.target.value) }))
              }
              className="w-20 rounded-xl border border-slate-200 px-3 py-2 text-center text-sm font-bold"
            />
          </div>
        ))}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="fixed bottom-20 left-4 right-4 z-40 mx-auto max-w-lg rounded-xl bg-edu-navy py-4 text-sm font-bold text-white shadow-lg md:static md:z-auto md:mx-0 md:mt-6 md:max-w-none"
      >
        {saving ? "Saving…" : "Save grades"}
      </button>
    </form>
  );
}
