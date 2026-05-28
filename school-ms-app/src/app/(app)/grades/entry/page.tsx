import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { GradeEntryForm } from "@/components/edu/grade-entry-form";
import { Role } from "@/lib/types";

export default async function GradeEntryPage() {
  const session = await requireSession([Role.ADMIN, Role.TEACHER]);

  const classWhere =
    session.role === Role.TEACHER
      ? { teacher: { userId: session.userId } }
      : {};

  const classes = await prisma.class.findMany({
    where: classWhere,
    include: {
      enrollments: { include: { student: { include: { user: true } } } },
      gradeRecords: true,
    },
  });

  const studentsByClass: Record<string, { id: string; name: string; score: number }[]> = {};
  const initialScores: Record<string, Record<string, number>> = {};

  for (const c of classes) {
    studentsByClass[c.id] = c.enrollments.map((e) => ({
      id: e.student.id,
      name: e.student.user.name,
      score: 0,
    }));
    initialScores[c.id] = {};
    for (const g of c.gradeRecords) {
      if (g.assessment === "Midterm Exam") {
        initialScores[c.id][g.studentId] = g.score;
      }
    }
  }

  return (
    <div>
      <Link href="/grades" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back
      </Link>
      <h1 className="mb-4 text-lg font-bold text-slate-900">Grade entry</h1>
      <GradeEntryForm
        classes={classes.map((c) => ({ id: c.id, name: c.name }))}
        studentsByClass={studentsByClass}
        initialScores={initialScores}
      />
    </div>
  );
}
