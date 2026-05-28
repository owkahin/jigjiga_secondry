import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { MarkAttendanceForm } from "@/components/edu/mark-attendance-form";
import { Role } from "@/lib/types";

export default async function MarkAttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ classId?: string }>;
}) {
  const session = await requireSession([Role.ADMIN, Role.TEACHER]);
  const params = await searchParams;

  const classWhere =
    session.role === Role.TEACHER
      ? { teacher: { userId: session.userId } }
      : {};

  const classes = await prisma.class.findMany({
    where: classWhere,
    include: {
      enrollments: {
        include: { student: { include: { user: true } } },
      },
    },
  });

  const selected = classes.find((c) => c.id === params.classId) ?? classes[0];
  if (!selected) {
    return <p className="text-sm text-slate-500">No classes assigned.</p>;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const existing = await prisma.attendance.findMany({
    where: { classId: selected.id, date: today },
  });

  const initial: Record<string, string> = {};
  for (const a of existing) initial[a.studentId] = a.status;

  const students = selected.enrollments.map((e) => ({
    id: e.student.id,
    name: e.student.user.name,
    studentId: e.student.studentId,
  }));

  return (
    <div>
      <Link href="/attendance" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back
      </Link>

      {classes.length > 1 && (
        <div className="mb-4 flex gap-2 overflow-x-auto">
          {classes.map((c) => (
            <Link
              key={c.id}
              href={`/attendance/mark?classId=${c.id}`}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${
                c.id === selected.id ? "bg-edu-navy text-white" : "edu-card text-slate-600"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}

      <MarkAttendanceForm
        classId={selected.id}
        className={selected.name}
        dateIso={today.toISOString()}
        students={students}
        initial={initial}
      />
    </div>
  );
}
