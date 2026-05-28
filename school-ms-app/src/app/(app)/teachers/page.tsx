import Link from "next/link";
import { ChevronLeft, Mail, UserPlus } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Role } from "@/lib/types";

export default async function TeachersPage() {
  await requireSession([Role.ADMIN]);

  const teachers = await prisma.teacher.findMany({
    include: {
      user: true,
      classes: true,
    },
    orderBy: { user: { name: "asc" } },
  });

  return (
    <div className="space-y-5">
      <Link href="/more" className="inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back
      </Link>

      <div className="edu-gradient-header edu-hero-bleed rounded-3xl px-5 py-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-white">Faculty</h1>
            <p className="text-sm text-blue-100">{teachers.length} teachers</p>
          </div>
          <Link
            href="/admin/teachers/new"
            className="flex items-center gap-1.5 rounded-xl bg-white/20 px-3 py-2 text-xs font-semibold text-white"
          >
            <UserPlus className="h-4 w-4" />
            Add
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {teachers.map((t) => (
          <div key={t.id} className="edu-card flex gap-4 p-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-edu-blue-light text-lg font-bold text-edu-navy">
              {t.user.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-slate-900">{t.user.name}</p>
              <p className="text-sm text-edu-navy">{t.department ?? "Faculty"}</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <Mail className="h-3 w-3" />
                {t.user.email}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                {t.classes.length} class{t.classes.length === 1 ? "" : "es"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
