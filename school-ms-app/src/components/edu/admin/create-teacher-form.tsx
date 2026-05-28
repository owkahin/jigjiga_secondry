"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createTeacher } from "@/app/admin-actions";
import { FormField, inputClass } from "./form-field";

export function CreateTeacherForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const fd = new FormData(e.currentTarget);
    try {
      await createTeacher({
        name: String(fd.get("name")),
        email: String(fd.get("email")),
        password: String(fd.get("password")),
        department: String(fd.get("department")),
      });
      router.push("/teachers");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create teacher");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="edu-card space-y-4 p-4">
        <FormField label="Full name">
          <input name="name" required className={inputClass} placeholder="Dr. Jane Smith" />
        </FormField>
        <FormField label="Email">
          <input name="email" type="email" required className={inputClass} placeholder="jane@school.edu" />
        </FormField>
        <FormField label="Password">
          <input
            name="password"
            type="password"
            required
            minLength={6}
            defaultValue="teacher123"
            className={inputClass}
          />
        </FormField>
        <FormField label="Department">
          <input name="department" className={inputClass} placeholder="Mathematics" />
        </FormField>
      </div>
      {error && <p className="text-center text-sm text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-edu-navy py-3 text-sm font-bold text-white disabled:opacity-60"
      >
        {pending ? "Creating…" : "Add teacher"}
      </button>
    </form>
  );
}
