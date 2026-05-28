"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { assignFee } from "@/app/fee-actions";
import { FormField, inputClass, selectClass } from "./form-field";

type StudentWithUser = {
  id: string;
  studentId: string;
  user: {
    name: string;
    email: string;
  };
};

export function AssignFeeForm({ students }: { students: StudentWithUser[] }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Compute default values: 2500 Birr monthly, next month's 1st day as default due date
  const defaultLabel = "Tuition Fee";
  const defaultAmount = 2500;
  
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  nextMonth.setDate(1);
  const defaultDueDate = nextMonth.toISOString().split("T")[0];

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);

    const fd = new FormData(e.currentTarget);
    const studentId = String(fd.get("studentId"));
    const label = String(fd.get("label"));
    const amount = Number(fd.get("amount"));
    const dueDateIso = String(fd.get("dueDate"));

    if (!studentId) {
      setError("Please select a student.");
      setPending(false);
      return;
    }

    try {
      await assignFee({
        studentId,
        label,
        amount,
        dueDateIso,
      });
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to assign fee");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="edu-card space-y-4 p-4">
        <FormField label="Select Student">
          <select name="studentId" required className={selectClass} defaultValue="">
            <option value="" disabled>
              -- Select student profile --
            </option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.user.name} ({student.studentId})
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Fee Description / Label">
          <input
            name="label"
            required
            className={inputClass}
            placeholder="e.g. Tuition Fee"
            defaultValue={defaultLabel}
          />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="Amount (ETB)">
            <input
              name="amount"
              type="number"
              min="1"
              required
              className={inputClass}
              placeholder="e.g. 2500"
              defaultValue={defaultAmount}
            />
          </FormField>

          <FormField label="Due Date">
            <input
              name="dueDate"
              type="date"
              required
              className={inputClass}
              defaultValue={defaultDueDate}
            />
          </FormField>
        </div>
      </div>

      {error && <p className="text-center text-sm text-rose-600 font-medium">{error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-edu-navy py-3 text-sm font-bold text-white disabled:opacity-60 hover:bg-edu-navy/90 transition-colors shadow-sm"
      >
        {pending ? "Assigning Fee…" : "Assign Monthly Fee"}
      </button>
    </form>
  );
}
