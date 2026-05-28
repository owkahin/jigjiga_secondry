import Link from "next/link";
import { Bell, ChevronRight, Clock, MapPin } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getStudentForSession } from "@/lib/student";
import { StatusChip } from "@/components/edu/status-chip";
import { Role } from "@/lib/types";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default async function HomePage() {
  const session = await requireSession();
  const firstName = session.name.split(" ")[0];

  if (session.role === Role.STUDENT) {
    const student = await getStudentForSession(session);
    if (!student) return null;

    const [announcements, assignments, enrollments, unread, attendance] = await Promise.all([
      prisma.announcement.findMany({ orderBy: { createdAt: "desc" }, take: 3 }),
      prisma.assignment.findMany({
        where: { studentId: student.id, status: "PENDING" },
        orderBy: { dueDate: "asc" },
        take: 3,
        include: { class: true },
      }),
      prisma.enrollment.findMany({
        where: { studentId: student.id },
        include: { class: { include: { teacher: { include: { user: true } }, scheduleSlots: true } } },
      }),
      prisma.message.count({ where: { toUserId: session.userId, read: false } }),
      prisma.attendance.findMany({ where: { studentId: student.id } }),
    ]);

    const present = attendance.filter((a) => a.status === "PRESENT" || a.status === "LATE").length;
    const attPct = attendance.length ? Math.round((present / attendance.length) * 1000) / 10 : 0;

    const now = new Date();
    const day = now.getDay();
    const nextSlot = enrollments
      .flatMap((e) =>
        e.class.scheduleSlots.map((s) => ({ ...s, class: e.class, enrollment: e }))
      )
      .filter((s) => s.dayOfWeek === day)
      .sort((a, b) => a.startTime.localeCompare(b.startTime))[0];

    return (
      <div className="space-y-5">
        <div className="edu-gradient-header edu-hero-bleed edu-hero-bleed-top rounded-b-3xl px-5 pb-6 pt-2 md:px-6 md:pb-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-100">{greeting()},</p>
              <h1 className="text-2xl font-bold text-white">{firstName}</h1>
            </div>
            <Link
              href="/inbox"
              className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/15"
            >
              <Bell className="h-5 w-5 text-white" />
              {unread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                  {unread}
                </span>
              )}
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 md:gap-4">
            <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur">
              <p className="text-xs text-blue-100">Attendance</p>
              <p className="text-xl font-bold text-white">{attPct}%</p>
            </div>
            <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur">
              <p className="text-xs text-blue-100">GPA</p>
              <p className="text-xl font-bold text-white">{student.gpa.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {nextSlot && (
          <div className="edu-card p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-edu-navy">Next class</p>
            <h3 className="mt-1 text-lg font-bold text-slate-900">{nextSlot.class.name}</h3>
            <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-600">
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4 text-edu-navy" />
                {nextSlot.startTime} – {nextSlot.endTime}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4 text-edu-navy" />
                {nextSlot.room ?? nextSlot.class.room}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-500">{nextSlot.class.teacher.user.name}</p>
            <Link
              href="/schedule"
              className="mt-4 flex w-full items-center justify-center rounded-xl bg-edu-navy py-2.5 text-sm font-semibold text-white"
            >
              View schedule
            </Link>
          </div>
        )}

        <div className="edu-split">
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Announcements</h2>
              <Link href="/announcements" className="text-sm font-medium text-edu-navy">
                See all
              </Link>
            </div>
            <div className="space-y-2">
              {announcements.map((a) => (
                <div key={a.id} className="edu-card p-4">
                  <p className="font-semibold text-slate-900">{a.title}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-500">{a.body}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Upcoming assignments</h2>
              <Link href="/assignments" className="text-sm font-medium text-edu-navy">
                See all
              </Link>
            </div>
            <div className="space-y-2">
              {assignments.map((a) => (
                <div key={a.id} className="edu-card flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium text-slate-900">{a.title}</p>
                    <p className="text-xs text-slate-500">
                      {a.class?.name} · Due {a.dueDate.toLocaleDateString()}
                    </p>
                  </div>
                  <StatusChip status={a.status} />
                </div>
              ))}
              {assignments.length === 0 && (
                <p className="text-center text-sm text-slate-500">No pending assignments</p>
              )}
            </div>
          </section>
        </div>
      </div>
    );
  }

  const [students, classes, todayAtt] = await Promise.all([
    prisma.student.count(),
    prisma.class.count(),
    prisma.attendance.count({
      where: {
        date: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      },
    }),
  ]);

  return (
    <div className="space-y-5">
      <div className="edu-gradient-header edu-hero-bleed edu-hero-bleed-top rounded-b-3xl px-5 pb-6 pt-2">
        <p className="text-sm text-blue-100">{greeting()},</p>
        <h1 className="text-2xl font-bold text-white">{firstName}</h1>
        <p className="mt-1 text-sm capitalize text-blue-100">{session.role.toLowerCase()} portal</p>
      </div>

      <div className="edu-grid-2 md:max-w-md lg:max-w-none">
        <div className="edu-card p-4 text-center">
          <p className="text-2xl font-bold text-edu-navy">{students}</p>
          <p className="text-xs text-slate-500">Students</p>
        </div>
        <div className="edu-card p-4 text-center">
          <p className="text-2xl font-bold text-edu-navy">{classes}</p>
          <p className="text-xs text-slate-500">Classes</p>
        </div>
      </div>

      <div className="edu-card divide-y divide-slate-100">
        {[
          { href: "/attendance/mark", label: "Mark attendance", sub: `${todayAtt} records today` },
          { href: "/grades/entry", label: "Enter grades", sub: "Midterm & assessments" },
          { href: "/students", label: "Student directory", sub: "View all students" },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center justify-between px-4 py-4 hover:bg-slate-50"
          >
            <div>
              <p className="font-semibold text-slate-900">{item.label}</p>
              <p className="text-xs text-slate-500">{item.sub}</p>
            </div>
            <ChevronRight className="h-5 w-5 text-slate-400" />
          </Link>
        ))}
      </div>
    </div>
  );
}
