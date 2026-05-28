"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { sendMessage } from "@/app/actions";

type Recipient = { userId: string; name: string; studentId: string };

export function ComposeMessageForm({ recipients }: { recipients: Recipient[] }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const fd = new FormData(e.currentTarget);
    try {
      await sendMessage({
        toUserId: String(fd.get("toUserId")),
        subject: String(fd.get("subject")),
        body: String(fd.get("body")),
      });
      router.push("/inbox");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="edu-card p-4 space-y-4">
        <label className="block">
          <span className="text-xs font-semibold uppercase text-slate-500">To</span>
          <select
            name="toUserId"
            required
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
          >
            <option value="">Select student…</option>
            {recipients.map((r) => (
              <option key={r.userId} value={r.userId}>
                {r.name} ({r.studentId})
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-semibold uppercase text-slate-500">Subject</span>
          <input
            name="subject"
            required
            maxLength={120}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            placeholder="e.g. Midterm review session"
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold uppercase text-slate-500">Message</span>
          <textarea
            name="body"
            required
            rows={5}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            placeholder="Write your message…"
          />
        </label>
      </div>
      {error && <p className="text-center text-sm text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-edu-navy py-3 text-sm font-bold text-white disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
