"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createGradeRecord } from "@/app/admin-actions";
import { FormField, inputClass, selectClass } from "./form-field";

type Student = { id: string; name: string; studentId: string };
type ClassOption = { id: string; name: string };

export function CreateGradeForm({
  students,
  classes,
}: {
  students: Student[];
  classes: ClassOption[];
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const fd = new FormData(e.currentTarget);
    try {
      await createGradeRecord({
        studentId: String(fd.get("studentId")),
        classId: String(fd.get("classId")),
        assessment: String(fd.get("assessment")),
        score: Number(fd.get("score")),
        maxScore: Number(fd.get("maxScore") || 100),
      });
      router.push("/grades");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add grade");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="edu-card space-y-4 p-4">
        <FormField label="Student">
          <select name="studentId" required className={selectClass}>
            <option value="">Select student…</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.studentId})
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Class">
          <select name="classId" required className={selectClass}>
            <option value="">Select class…</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Assessment">
          <input
            name="assessment"
            required
            className={inputClass}
            placeholder="Midterm Exam"
            defaultValue="Midterm Exam"
          />
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Score">
            <input name="score" type="number" min={0} max={100} required className={inputClass} />
          </FormField>
          <FormField label="Max score">
            <input name="maxScore" type="number" min={1} defaultValue={100} className={inputClass} />
          </FormField>
        </div>
      </div>
      {error && <p className="text-center text-sm text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-edu-navy py-3 text-sm font-bold text-white disabled:opacity-60"
      >
        {pending ? "Saving…" : "Add grade"}
      </button>
    </form>
  );
}
