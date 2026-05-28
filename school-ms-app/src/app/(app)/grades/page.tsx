import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getStudentForSession } from "@/lib/student";
import { Role } from "@/lib/types";

export default async function GradesPage() {
  const session = await requireSession();

  if (session.role === Role.STUDENT) {
    const student = await getStudentForSession(session);
    if (!student) return null;

    const enrollments = await prisma.enrollment.findMany({
      where: { studentId: student.id },
      include: { class: true },
      orderBy: { progressPercent: "desc" },
    });

    const topPct =
      student.gpa >= 3.8 ? "Top 5%" : student.gpa >= 3.5 ? "Top 15%" : null;

    return (
      <div className="space-y-5">
        <div className="edu-gradient-header edu-hero-bleed edu-hero-bleed-top rounded-b-3xl px-5 pb-6 pt-2">
          <p className="text-sm text-blue-100">Current semester</p>
          <h1 className="text-xl font-bold text-white">{student.semesterName}</h1>
          <div className="mt-4 flex items-end gap-3">
            <p className="text-4xl font-bold text-white">{student.gpa.toFixed(2)}</p>
            {topPct && (
              <span className="mb-2 rounded-full bg-emerald-400/30 px-3 py-1 text-xs font-semibold text-white">
                {topPct}
              </span>
            )}
          </div>
          <p className="text-sm text-blue-100">Cumulative GPA</p>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {enrollments.map((e) => (
            <div key={e.id} className="edu-card p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-900">{e.class.name}</h3>
                  <p className="text-sm text-slate-500">{e.class.subject}</p>
                </div>
                <span className="text-xl font-bold text-edu-navy">{e.letterGrade ?? "—"}</span>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Progress</span>
                  <span>{e.progressPercent}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-edu-navy transition-all"
                    style={{ width: `${e.progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="edu-gradient-header edu-hero-bleed edu-hero-bleed-top rounded-b-3xl px-5 pb-5 pt-2">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-white">Grades</h1>
            <p className="text-sm text-blue-100">Manage student assessments</p>
          </div>
          {session.role === Role.ADMIN && (
            <Link
              href="/admin/grades/new"
              className="flex items-center gap-1.5 rounded-xl bg-white/20 px-3 py-2 text-xs font-semibold text-white hover:bg-white/30 transition-colors"
            >
              Add Grade
            </Link>
          )}
        </div>
      </div>
      <div className="space-y-3">
        <Link
          href="/grades/entry"
          className="edu-card flex items-center justify-between p-4 font-semibold text-edu-navy hover:bg-slate-50 transition-colors"
        >
          Enter grades
          <span className="text-slate-400">→</span>
        </Link>
        {session.role === Role.ADMIN && (
          <Link
            href="/admin/grades/new"
            className="edu-card block p-4 text-center font-semibold text-edu-navy bg-slate-50 border border-dashed border-slate-200 hover:bg-slate-100 transition-colors"
          >
            + Add single grade record (Admin)
          </Link>
        )}
      </div>
    </div>
  );
}
