"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createAnnouncement } from "@/app/actions";

export function CreateAnnouncementForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const fd = new FormData(e.currentTarget);
    await createAnnouncement({
      title: String(fd.get("title")),
      body: String(fd.get("body")),
    });
    setOpen(false);
    setPending(false);
    router.refresh();
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full rounded-xl border-2 border-dashed border-edu-navy/30 py-3 text-sm font-semibold text-edu-navy"
      >
        + Post announcement
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="edu-card space-y-3 p-4">
      <p className="font-semibold text-slate-900">New announcement</p>
      <input
        name="title"
        required
        placeholder="Title"
        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
      />
      <textarea
        name="body"
        required
        rows={3}
        placeholder="Message for all students…"
        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
      />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="flex-1 rounded-xl border border-slate-200 py-2 text-sm font-medium"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={pending}
          className="flex-1 rounded-xl bg-edu-navy py-2 text-sm font-bold text-white disabled:opacity-60"
        >
          {pending ? "Posting…" : "Publish"}
        </button>
      </div>
    </form>
  );
}
