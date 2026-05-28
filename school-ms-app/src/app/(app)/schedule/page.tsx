import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { getStudentForSession, formatTime12 } from "@/lib/student";
import { Role } from "@/lib/types";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default async function SchedulePage() {
  const session = await requireSession();
  const today = new Date();
  const dayOfWeek = today.getDay();

  let slots: {
    id: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    room: string | null;
    topic: string | null;
    class: { name: string; teacher: { user: { name: string } } };
  }[] = [];

  if (session.role === Role.STUDENT) {
    const student = await getStudentForSession(session);
    if (!student) return null;
    const enrollments = await prisma.enrollment.findMany({
      where: { studentId: student.id },
      include: {
        class: {
          include: {
            scheduleSlots: { orderBy: { startTime: "asc" } },
            teacher: { include: { user: true } },
          },
        },
      },
    });
    slots = enrollments.flatMap((e) =>
      e.class.scheduleSlots.map((s) => ({
        ...s,
        class: { name: e.class.name, teacher: e.class.teacher },
      }))
    );
  } else {
    const where =
      session.role === Role.TEACHER
        ? { teacher: { userId: session.userId } }
        : {};
    const classes = await prisma.class.findMany({
      where,
      include: {
        scheduleSlots: { orderBy: { startTime: "asc" } },
        teacher: { include: { user: true } },
      },
    });
    slots = classes.flatMap((c) =>
      c.scheduleSlots.map((s) => ({
        ...s,
        class: { name: c.name, teacher: c.teacher },
      }))
    );
  }

  const todaySlots = slots
    .filter((s) => s.dayOfWeek === dayOfWeek)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - dayOfWeek + i);
    return d;
  });

  const todayLabel = formatDate(today, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-5">
      <div className="edu-gradient-header edu-hero-bleed edu-hero-bleed-top rounded-b-3xl px-5 pb-5 pt-2">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-white">Schedule</h1>
            <p className="text-sm text-blue-100">{todayLabel}</p>
          </div>
          {session.role === Role.ADMIN && (
            <Link
              href="/admin/schedule/new"
              className="flex items-center gap-1.5 rounded-xl bg-white/20 px-3 py-2 text-xs font-semibold text-white hover:bg-white/30 transition-colors"
            >
              Add Schedule
            </Link>
          )}
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {weekDays.map((d, i) => {
          const active = d.toDateString() === today.toDateString();
          return (
            <div
              key={i}
              className={`flex shrink-0 flex-col items-center rounded-2xl px-4 py-3 ${
                active ? "bg-edu-navy text-white" : "edu-card text-slate-600"
              }`}
            >
              <span className="text-[10px] font-medium">{DAYS[d.getDay()]}</span>
              <span className="text-lg font-bold">{d.getDate()}</span>
            </div>
          );
        })}
      </div>

      <div className="space-y-3">
        {todaySlots.length === 0 ? (
          <p className="edu-card p-6 text-center text-sm text-slate-500">No classes scheduled today</p>
        ) : (
          todaySlots.map((slot, i) => (
            <div key={slot.id} className="edu-card relative overflow-hidden p-4 pl-6">
              <div className="absolute left-0 top-0 h-full w-1 bg-edu-navy" />
              <p className="text-xs font-semibold text-edu-navy">
                {formatTime12(slot.startTime)} – {formatTime12(slot.endTime)}
              </p>
              <h3 className="mt-1 font-bold text-slate-900">{slot.class.name}</h3>
              {slot.topic && <p className="text-sm text-slate-600">{slot.topic}</p>}
              <p className="mt-2 text-sm text-slate-500">
                {slot.room} · {slot.class.teacher.user.name}
              </p>
            </div>
          ))
        )}
      </div>

      <section>
        <h2 className="mb-3 font-bold text-slate-900">Full week</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5].map((dow) => {
            const daySlots = slots.filter((s) => s.dayOfWeek === dow);
            if (!daySlots.length) return null;
            return (
              <div key={dow}>
                <p className="mb-2 text-sm font-semibold text-slate-500">{DAYS[dow]}</p>
                <div className="space-y-2">
                  {daySlots.map((s) => (
                    <div key={s.id} className="edu-card flex justify-between p-3 text-sm">
                      <span className="font-medium">{s.class.name}</span>
                      <span className="text-slate-500">
                        {s.startTime} · {s.room}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
