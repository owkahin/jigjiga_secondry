"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClass, createScheduleSlot } from "@/app/admin-actions";
import { FormField, inputClass, selectClass } from "./form-field";

type ClassOption = { id: string; name: string };
type TeacherOption = { id: string; name: string };

const DAYS = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
];

export function CreateScheduleForm({
  classes,
  teachers,
}: {
  classes: ClassOption[];
  teachers: TeacherOption[];
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newClass, setNewClass] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const fd = new FormData(e.currentTarget);

    try {
      let classId = String(fd.get("classId") || "");

      if (newClass) {
        const result = await createClass({
          name: String(fd.get("className")),
          subject: String(fd.get("subject")),
          teacherId: String(fd.get("teacherId")),
          room: String(fd.get("classRoom") || ""),
          schedule: String(fd.get("classSchedule") || ""),
        });
        classId = result.classId;
      }

      if (!classId) throw new Error("Select or create a class");

      await createScheduleSlot({
        classId,
        dayOfWeek: Number(fd.get("dayOfWeek")),
        startTime: String(fd.get("startTime")),
        endTime: String(fd.get("endTime")),
        room: String(fd.get("room") || ""),
        topic: String(fd.get("topic") || ""),
      });

      router.push("/schedule");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add schedule");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="edu-card flex cursor-pointer items-center gap-3 p-4">
        <input
          type="checkbox"
          checked={newClass}
          onChange={(e) => setNewClass(e.target.checked)}
          className="h-4 w-4 rounded text-edu-navy"
        />
        <span className="text-sm font-medium text-slate-800">Create new class first</span>
      </label>

      {newClass ? (
        <div className="edu-card space-y-4 p-4">
          <p className="text-sm font-semibold text-edu-navy">New class</p>
          <FormField label="Class name">
            <input name="className" required={newClass} className={inputClass} placeholder="Advanced Physics II" />
          </FormField>
          <FormField label="Subject">
            <input name="subject" required={newClass} className={inputClass} placeholder="Physics" />
          </FormField>
          <FormField label="Teacher">
            <select name="teacherId" required={newClass} className={selectClass}>
              <option value="">Select teacher…</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Room">
            <input name="classRoom" className={inputClass} placeholder="Lab 204" />
          </FormField>
          <FormField label="Schedule note">
            <input name="classSchedule" className={inputClass} placeholder="Mon/Wed/Fri" />
          </FormField>
        </div>
      ) : (
        <div className="edu-card p-4">
          <FormField label="Class">
            <select name="classId" required={!newClass} className={selectClass}>
              <option value="">Select class…</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </FormField>
        </div>
      )}

      <div className="edu-card space-y-4 p-4">
        <p className="text-sm font-semibold text-edu-navy">Schedule slot</p>
        <FormField label="Day">
          <select name="dayOfWeek" required className={selectClass} defaultValue={1}>
            {DAYS.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </select>
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Start time">
            <input name="startTime" required className={inputClass} placeholder="09:00" />
          </FormField>
          <FormField label="End time">
            <input name="endTime" required className={inputClass} placeholder="10:30" />
          </FormField>
        </div>
        <FormField label="Room">
          <input name="room" className={inputClass} placeholder="Lab 204" />
        </FormField>
        <FormField label="Topic">
          <input name="topic" className={inputClass} placeholder="Quantum Mechanics" />
        </FormField>
      </div>

      {error && <p className="text-center text-sm text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-edu-navy py-3 text-sm font-bold text-white disabled:opacity-60"
      >
        {pending ? "Saving…" : "Add schedule"}
      </button>
    </form>
  );
}
