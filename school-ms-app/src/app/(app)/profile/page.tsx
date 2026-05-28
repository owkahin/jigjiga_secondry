import Link from "next/link";
import { Phone, Mail, MapPin, ChevronLeft } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { getStudentForSession } from "@/lib/student";
import { prisma } from "@/lib/db";
import { Role } from "@/lib/types";

export default async function ProfilePage() {
  const session = await requireSession();

  if (session.role !== Role.STUDENT) {
    return (
      <div>
        <Link href="/more" className="mb-4 inline-flex items-center gap-1 text-sm text-edu-navy">
          <ChevronLeft className="h-4 w-4" /> Back
        </Link>
        <div className="edu-card p-6 text-center">
          <p className="font-semibold text-slate-900">{session.name}</p>
          <p className="text-sm text-slate-500">{session.email}</p>
          <p className="mt-2 capitalize text-edu-navy">{session.role.toLowerCase()}</p>
        </div>
      </div>
    );
  }

  const student = await getStudentForSession(session);
  if (!student) return null;

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: student.id },
    include: { class: true },
  });

  const initials = session.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2);

  return (
    <div className="space-y-5">
      <Link href="/more" className="inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back
      </Link>

      <div className="edu-gradient-header edu-card overflow-hidden border-0 p-0">
        <div className="p-6 text-center text-white">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white/20 text-2xl font-bold">
            {initials}
          </div>
          <h1 className="mt-4 text-xl font-bold">{session.name}</h1>
          <p className="text-sm text-blue-100">ID: {student.studentId}</p>
          <div className="mt-4 inline-flex rounded-full bg-white/20 px-4 py-1.5 text-sm font-semibold">
            GPA {student.gpa.toFixed(2)}
          </div>
        </div>
      </div>

      <section className="edu-card p-4">
        <h2 className="font-bold text-slate-900">Personal information</h2>
        <dl className="mt-4 space-y-3 text-sm">
          {[
            ["Birthday", student.birthday],
            ["Gender", student.gender],
            ["Phone", student.phone],
            ["Email", session.email],
            ["Address", student.address],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 border-b border-slate-50 pb-3 last:border-0">
              <dt className="text-slate-500">{label}</dt>
              <dd className="text-right font-medium text-slate-800">{value ?? "—"}</dd>
            </div>
          ))}
        </dl>
      </section>

      {student.emergencyName && (
        <section className="edu-card border-rose-100 bg-rose-50/50 p-4">
          <h2 className="font-bold text-rose-900">Emergency contact</h2>
          <p className="mt-2 font-semibold text-slate-900">{student.emergencyName}</p>
          <a
            href={`tel:${student.emergencyPhone}`}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-3 text-sm font-semibold text-white"
          >
            <Phone className="h-4 w-4" />
            {student.emergencyPhone}
          </a>
        </section>
      )}

      <section className="edu-card p-4">
        <h2 className="font-bold text-slate-900">Enrolled subjects</h2>
        <ul className="mt-3 space-y-2">
          {enrollments.map((e) => (
            <li
              key={e.id}
              className="flex items-center justify-between rounded-xl bg-edu-blue-light px-4 py-3"
            >
              <span className="font-medium text-slate-800">{e.class.name}</span>
              <span className="text-lg font-bold text-edu-navy">{e.letterGrade ?? "—"}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
