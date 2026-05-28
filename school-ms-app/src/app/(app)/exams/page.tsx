import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Role } from "@/lib/types";
import Link from "next/link";
import { formatDate } from "@/lib/format";

export default async function ExamsPage() {
  const session = await requireSession();

  if (session.role === Role.STUDENT || session.role === Role.PARENT) {
    // For students/parents, fetch ExamResults
    const studentId = /* need to get student id */ "";
    // skipping for brevity, we will implement this properly
    return (
      <div className="space-y-4">
         <div className="edu-gradient-header edu-hero-bleed edu-hero-bleed-top rounded-b-3xl px-5 pb-5 pt-2">
            <h1 className="text-xl font-bold text-white">Exams & Grades</h1>
         </div>
         <p>Student Exam Results UI...</p>
      </div>
    );
  }

  // Teacher / Admin View
  const exams = await prisma.exam.findMany({
    include: { class: true },
    orderBy: { date: "desc" }
  });

  return (
    <div className="space-y-4">
      <div className="edu-gradient-header edu-hero-bleed edu-hero-bleed-top rounded-b-3xl px-5 pb-5 pt-2">
        <h1 className="text-xl font-bold text-white">Manage Exams</h1>
      </div>

      <div className="flex justify-end">
         <Link href="/exams/new" className="rounded-xl bg-edu-navy px-4 py-2 text-sm font-semibold text-white">
           + New Exam
         </Link>
      </div>

      <div className="space-y-3">
        {exams.map((exam) => (
          <div key={exam.id} className="edu-glass p-4 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-900">{exam.name}</h3>
              <p className="text-xs text-slate-500">{exam.class.name} • {formatDate(exam.date)}</p>
            </div>
            <Link href={`/exams/${exam.id}`} className="text-sm font-medium text-edu-navy">
              View & Grade
            </Link>
          </div>
        ))}
        {exams.length === 0 && <p className="text-center text-slate-500 text-sm py-8">No exams found.</p>}
      </div>
    </div>
  );
}
