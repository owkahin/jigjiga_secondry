import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { attendancePercent } from "@/lib/student";
import { ProgressRing } from "@/components/edu/progress-ring";
import { Role } from "@/lib/types";

export default async function ReportPage({
  searchParams,
}: {
  searchParams: Promise<{ studentId?: string }>;
}) {
  await requireSession([Role.ADMIN, Role.TEACHER]);
  const params = await searchParams;

  const student = await prisma.student.findFirst({
    where: params.studentId ? { id: params.studentId } : undefined,
    orderBy: { gpa: "desc" },
    include: {
      user: true,
      enrollments: { include: { class: true } },
      attendances: true,
      feedback: { include: { teacher: { include: { user: true } } } },
      assignments: { where: { status: "PENDING" }, take: 3 },
    },
  });

  if (!student) return <p className="text-sm text-slate-500">No student found.</p>;

  const present = student.attendances.filter(
    (a) => a.status === "PRESENT" || a.status === "LATE"
  ).length;
  const attPct = attendancePercent(present, student.attendances.length);
  const feedback = student.feedback[0];

  return (
    <div className="space-y-5 pb-8">
      <Link href="/students" className="inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back
      </Link>

      <div className="edu-gradient-header edu-card overflow-hidden border-0 p-0">
        <div className="p-6 text-white">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-xl font-bold">{student.user.name}</h1>
              <p className="text-sm text-blue-100">Grade {student.gradeLevel}</p>
            </div>
            {feedback?.rating && (
              <span className="rounded-full bg-emerald-400/30 px-3 py-1 text-xs font-bold">
                {feedback.rating}
              </span>
            )}
          </div>
          <p className="mt-4 text-3xl font-bold">GPA {student.gpa.toFixed(2)}</p>
        </div>
      </div>

      <div className="edu-card flex items-center justify-around p-6">
        <ProgressRing value={attPct} size={100} label="Attendance" />
        <div className="text-center">
          <p className="text-3xl font-bold text-edu-navy">{student.enrollments.length}</p>
          <p className="text-sm text-slate-500">Subjects</p>
        </div>
      </div>

      {feedback && (
        <section className="edu-card p-4">
          <h2 className="font-bold text-slate-900">Faculty feedback</h2>
          <p className="mt-2 text-sm italic text-slate-600">&ldquo;{feedback.content}&rdquo;</p>
          <p className="mt-2 text-xs text-slate-400">— {feedback.teacher.user.name}</p>
        </section>
      )}

      <section className="edu-card p-4">
        <h2 className="font-bold text-slate-900">Subject performance</h2>
        <ul className="mt-3 space-y-3">
          {student.enrollments.map((e) => (
            <li key={e.id}>
              <div className="flex justify-between text-sm">
                <span className="font-medium">{e.class.name}</span>
                <span className="font-bold text-edu-navy">{e.letterGrade}</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-edu-navy"
                  style={{ width: `${e.progressPercent}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>

      {student.assignments.length > 0 && (
        <section className="edu-card p-4">
          <h2 className="font-bold text-slate-900">Upcoming milestones</h2>
          <ul className="mt-3 space-y-2">
            {student.assignments.map((a) => (
              <li key={a.id} className="flex justify-between text-sm">
                <span>{a.title}</span>
                <span className="text-slate-500">{a.dueDate.toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <a
        href={`/api/calendar?studentId=${student.id}`}
        download="edumanage.ics"
        className="block w-full rounded-xl border-2 border-edu-navy py-3 text-center text-sm font-bold text-edu-navy"
      >
        Download calendar (.ics)
      </a>
    </div>
  );
}
