import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Role } from "@/lib/types";
import { CreateAnnouncementForm } from "@/components/edu/create-announcement-form";

export default async function AnnouncementsPage() {
  const session = await requireSession();
  const announcements = await prisma.announcement.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-5">
      <Link href="/more" className="inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back
      </Link>

      <div className="edu-gradient-header edu-hero-bleed rounded-3xl px-5 py-5">
        <h1 className="text-xl font-bold text-white">Announcements</h1>
        <p className="text-sm text-blue-100">{announcements.length} school updates</p>
      </div>

      {session.role === Role.ADMIN && <CreateAnnouncementForm />}

      <div className="grid gap-3 md:grid-cols-2">
        {announcements.map((a) => (
          <article key={a.id} className="edu-card p-4">
            <time className="text-xs text-slate-400">
              {a.createdAt.toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </time>
            <h2 className="mt-1 font-bold text-slate-900">{a.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{a.body}</p>
          </article>
        ))}
        {announcements.length === 0 && (
          <p className="edu-card p-8 text-center text-sm text-slate-500">No announcements yet</p>
        )}
      </div>
    </div>
  );
}
