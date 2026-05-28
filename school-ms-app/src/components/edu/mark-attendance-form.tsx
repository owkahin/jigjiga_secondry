"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { submitAttendance } from "@/app/actions";
import { formatDate } from "@/lib/format";
import { AttendanceStatus } from "@/lib/types";
import { StatusChip } from "@/components/edu/status-chip";

type Student = { id: string; name: string; studentId: string };

export function MarkAttendanceForm({
  classId,
  className,
  dateIso,
  students,
  initial,
}: {
  classId: string;
  className: string;
  dateIso: string;
  students: Student[];
  initial: Record<string, string>;
}) {
  const router = useRouter();
  const [statuses, setStatuses] = useState<Record<string, string>>(() => {
    const base = { ...initial };
    for (const s of students) {
      if (!base[s.id]) base[s.id] = AttendanceStatus.PRESENT;
    }
    return base;
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const counts = {
    present: Object.values(statuses).filter((s) => s === AttendanceStatus.PRESENT).length,
    absent: Object.values(statuses).filter((s) => s === AttendanceStatus.ABSENT).length,
    excused: Object.values(statuses).filter((s) => s === AttendanceStatus.EXCUSED).length,
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await submitAttendance(
        classId,
        dateIso,
        students.map((s) => ({ studentId: s.id, status: statuses[s.id] ?? AttendanceStatus.PRESENT }))
      );
      router.push("/attendance");
      router.refresh();
    } catch {
      setError("Failed to save attendance");
    }
    setSaving(false);
  }

  const options = [
    AttendanceStatus.PRESENT,
    AttendanceStatus.ABSENT,
    AttendanceStatus.EXCUSED,
    AttendanceStatus.LATE,
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="edu-card grid grid-cols-3 gap-2 p-4 text-center text-sm">
        <div>
          <p className="text-2xl font-bold text-emerald-600">{counts.present}</p>
          <p className="text-slate-500">Present</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-rose-600">{counts.absent}</p>
          <p className="text-slate-500">Absent</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-amber-600">{counts.excused}</p>
          <p className="text-slate-500">Excused</p>
        </div>
      </div>

      <p className="text-sm font-semibold text-slate-700">
        {className} · {formatDate(new Date(dateIso))}
      </p>

      <div className="space-y-2">
        {students.map((s) => (
          <div key={s.id} className="edu-card p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-900">{s.name}</p>
                <p className="text-xs text-slate-500">{s.studentId}</p>
              </div>
              <StatusChip status={statuses[s.id] ?? AttendanceStatus.PRESENT} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setStatuses((prev) => ({ ...prev, [s.id]: opt }))}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                    statuses[s.id] === opt
                      ? "bg-edu-navy text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {opt.toLowerCase()}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {error && <p className="text-sm text-rose-600">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className="fixed bottom-20 left-4 right-4 z-40 mx-auto max-w-lg rounded-xl bg-edu-navy py-4 text-sm font-bold text-white shadow-lg disabled:opacity-60 md:static md:z-auto md:mx-0 md:mt-6 md:max-w-none"
      >
        {saving ? "Submitting…" : "Submit attendance"}
      </button>
    </form>
  );
}
