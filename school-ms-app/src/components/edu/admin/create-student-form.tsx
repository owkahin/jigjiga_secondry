"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createStudent } from "@/app/admin-actions";
import { FormField, inputClass, selectClass } from "./form-field";

export function CreateStudentForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generate a random student ID suggestion
  const [suggestedStudentId] = useState(() => "STU" + Math.floor(1000 + Math.random() * 9000));

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const fd = new FormData(e.currentTarget);
    try {
      await createStudent({
        name: String(fd.get("name")),
        email: String(fd.get("email")),
        password: String(fd.get("password")),
        gradeLevel: String(fd.get("gradeLevel")),
        studentId: String(fd.get("studentId")),
      });
      router.push("/students");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create student");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="edu-card space-y-4 p-4">
        <FormField label="Full name">
          <input name="name" required className={inputClass} placeholder="Alex Carter" />
        </FormField>
        <FormField label="Email">
          <input name="email" type="email" required className={inputClass} placeholder="alex@school.edu" />
        </FormField>
        <FormField label="Password">
          <input
            name="password"
            type="password"
            required
            minLength={6}
            defaultValue="student123"
            className={inputClass}
          />
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Grade Level">
            <select name="gradeLevel" required className={selectClass} defaultValue="10">
              <option value="9">Grade 9</option>
              <option value="10">Grade 10</option>
              <option value="11">Grade 11</option>
              <option value="12">Grade 12</option>
            </select>
          </FormField>
          <FormField label="Student ID">
            <input
              name="studentId"
              required
              className={inputClass}
              placeholder="STU1001"
              defaultValue={suggestedStudentId}
            />
          </FormField>
        </div>
      </div>
      {error && <p className="text-center text-sm text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-edu-navy py-3 text-sm font-bold text-white disabled:opacity-60 hover:bg-edu-navy/90 transition-colors"
      >
        {pending ? "Creating…" : "Add student"}
      </button>
    </form>
  );
}
