"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createAttendanceRecord } from "@/app/admin-actions";
import { AttendanceStatus } from "@/lib/types";
import { FormField, inputClass, selectClass } from "./form-field";

type Student = { id: string; name: string; studentId: string };
type ClassOption = { id: string; name: string };

export function CreateAttendanceForm({
  students,
  classes,
}: {
  students: Student[];
  classes: ClassOption[];
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const today = new Date().toISOString().slice(0, 10);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const fd = new FormData(e.currentTarget);
    try {
      await createAttendanceRecord({
        studentId: String(fd.get("studentId")),
        classId: String(fd.get("classId")),
        dateIso: String(fd.get("date")),
        status: String(fd.get("status")),
        checkIn: String(fd.get("checkIn") || ""),
        checkOut: String(fd.get("checkOut") || ""),
      });
      router.push("/attendance");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add attendance");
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
        <FormField label="Date">
          <input name="date" type="date" required defaultValue={today} className={inputClass} />
        </FormField>
        <FormField label="Status">
          <select name="status" required className={selectClass} defaultValue={AttendanceStatus.PRESENT}>
            {Object.values(AttendanceStatus).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Check-in (optional)">
            <input name="checkIn" type="time" className={inputClass} />
          </FormField>
          <FormField label="Check-out (optional)">
            <input name="checkOut" type="time" className={inputClass} />
          </FormField>
        </div>
      </div>
      {error && <p className="text-center text-sm text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-edu-navy py-3 text-sm font-bold text-white disabled:opacity-60"
      >
        {pending ? "Saving…" : "Add attendance"}
      </button>
    </form>
  );
}
