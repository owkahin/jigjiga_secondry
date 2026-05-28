"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { assignFine } from "@/app/fee-actions";
import { FormField, inputClass, selectClass } from "./form-field";

type StudentWithUser = {
  id: string;
  studentId: string;
  user: {
    name: string;
    email: string;
  };
};

export function AssignFineForm({ students }: { students: StudentWithUser[] }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);

    const fd = new FormData(e.currentTarget);
    const studentId = String(fd.get("studentId"));
    const reason = String(fd.get("reason"));
    const amount = Number(fd.get("amount"));

    if (!studentId) {
      setError("Please select a student.");
      setPending(false);
      return;
    }

    try {
      await assignFine({
        studentId,
        reason,
        amount,
      });
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to assign fine");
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

        <FormField label="Reason for fine">
          <input
            name="reason"
            required
            className={inputClass}
            placeholder="e.g. Late book return, uniform violation"
          />
        </FormField>

        <FormField label="Amount (ETB)">
          <input
            name="amount"
            type="number"
            min="1"
            required
            className={inputClass}
            placeholder="e.g. 150"
          />
        </FormField>
      </div>

      {error && <p className="text-center text-sm text-rose-600 font-medium">{error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-edu-navy py-3 text-sm font-bold text-white disabled:opacity-60 hover:bg-edu-navy/90 transition-colors shadow-sm"
      >
        {pending ? "Assigning Fine…" : "Assign Fine"}
      </button>
    </form>
  );
}
