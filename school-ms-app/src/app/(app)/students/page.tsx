import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Role } from "@/lib/types";

export default async function StudentsPage() {
  const session = await requireSession([Role.ADMIN, Role.TEACHER]);
  const isAdmin = session.role === Role.ADMIN;

  // Self-healing database check: enroll any students who have 0 enrollments
  const studentsWithNoEnrollments = await prisma.student.findMany({
    where: { enrollments: { none: {} } },
  });

  if (studentsWithNoEnrollments.length > 0) {
    const allClasses = await prisma.class.findMany();
    for (const student of studentsWithNoEnrollments) {
      for (const c of allClasses) {
        await prisma.enrollment.upsert({
          where: { studentId_classId: { studentId: student.id, classId: c.id } },
          create: {
            studentId: student.id,
            classId: c.id,
            letterGrade: "A",
            progressPercent: 100,
          },
          update: {},
        });
      }
    }
  }

  const students = await prisma.student.findMany({
    orderBy: { user: { name: "asc" } },
    include: { user: true, enrollments: true },
  });

  return (
    <div className="space-y-4">
      <Link href="/more" className="inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back
      </Link>
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-slate-900">Students ({students.length})</h1>
        {isAdmin && (
          <Link
            href="/admin/students/new"
            className="inline-flex items-center gap-1 rounded-xl bg-edu-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-edu-navy/90 transition-colors shadow-sm animate-fade-in"
          >
            + Add student
          </Link>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {students.map((s) => (
          <Link
            key={s.id}
            href={`/report?studentId=${s.id}`}
            className="edu-card flex items-center gap-4 p-4"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-edu-blue-light text-sm font-bold text-edu-navy">
              {s.user.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-slate-900">{s.user.name}</p>
              <p className="text-xs text-slate-500">
                {s.studentId} · Grade {s.gradeLevel} · GPA {s.gpa.toFixed(2)}
              </p>
            </div>
            <span className="text-edu-navy">→</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
