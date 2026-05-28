import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getStudentForSession } from "@/lib/student";
import { StatusChip } from "@/components/edu/status-chip";
import { Role } from "@/lib/types";

export default async function AssignmentsPage() {
  const session = await requireSession([Role.STUDENT]);
  const student = await getStudentForSession(session);
  if (!student) return null;

  const assignments = await prisma.assignment.findMany({
    where: { studentId: student.id },
    orderBy: [{ status: "asc" }, { dueDate: "asc" }],
    include: { class: true },
  });

  const pending = assignments.filter((a) => a.status === "PENDING");
  const done = assignments.filter((a) => a.status !== "PENDING");

  return (
    <div className="space-y-5">
      <Link href="/more" className="inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back
      </Link>

      <div className="edu-gradient-header edu-hero-bleed rounded-3xl px-5 py-5">
        <h1 className="text-xl font-bold text-white">Assignments</h1>
        <p className="text-sm text-blue-100">
          {pending.length} pending · {done.length} completed
        </p>
      </div>

      {pending.length > 0 && (
        <section>
          <h2 className="mb-2 font-bold text-slate-900">Due soon</h2>
          <div className="space-y-2">
            {pending.map((a) => (
              <div key={a.id} className="edu-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">{a.title}</p>
                    <p className="text-xs text-slate-500">
                      {a.class?.name ?? "General"} · Due{" "}
                      {a.dueDate.toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <StatusChip status={a.status} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {done.length > 0 && (
        <section>
          <h2 className="mb-2 font-bold text-slate-900">Completed</h2>
          <div className="space-y-2">
            {done.map((a) => (
              <div key={a.id} className="edu-card p-4 opacity-80">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-slate-700">{a.title}</p>
                    <p className="text-xs text-slate-400">{a.class?.name}</p>
                  </div>
                  <StatusChip status={a.status} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {assignments.length === 0 && (
        <p className="edu-card p-8 text-center text-sm text-slate-500">No assignments</p>
      )}

      <a
        href="/api/calendar"
        download="edumanage.ics"
        className="block w-full rounded-xl border-2 border-edu-navy py-3 text-center text-sm font-bold text-edu-navy"
      >
        Download calendar (.ics)
      </a>
    </div>
  );
}
