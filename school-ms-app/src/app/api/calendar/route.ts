import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { Role } from "@/lib/types";

function formatIcsDate(d: Date) {
  return d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const studentId = searchParams.get("studentId");

  let targetStudentId: string | null = null;

  if (session.role === Role.STUDENT) {
    const student = await prisma.student.findUnique({
      where: { userId: session.userId },
    });
    targetStudentId = student?.id ?? null;
  } else if (studentId) {
    targetStudentId = studentId;
  }

  if (!targetStudentId) {
    return NextResponse.json({ error: "Student required" }, { status: 400 });
  }

  const [assignments, enrollments] = await Promise.all([
    prisma.assignment.findMany({
      where: { studentId: targetStudentId, status: "PENDING" },
      include: { class: true },
    }),
    prisma.enrollment.findMany({
      where: { studentId: targetStudentId },
      include: { class: { include: { scheduleSlots: true } } },
    }),
  ]);

  const events: string[] = [];
  const now = formatIcsDate(new Date());

  for (const a of assignments) {
    const uid = `assignment-${a.id}@edumanage`;
    const start = formatIcsDate(a.dueDate);
    const end = formatIcsDate(new Date(a.dueDate.getTime() + 60 * 60 * 1000));
    events.push(
      `BEGIN:VEVENT`,
      `UID:${uid}`,
      `DTSTAMP:${now}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:Due: ${a.title}`,
      `DESCRIPTION:${a.class?.name ?? "Assignment"}`,
      `END:VEVENT`
    );
  }

  for (const e of enrollments) {
    for (const slot of e.class.scheduleSlots) {
      const uid = `slot-${slot.id}@edumanage`;
      events.push(
        `BEGIN:VEVENT`,
        `UID:${uid}`,
        `DTSTAMP:${now}`,
        `SUMMARY:${e.class.name}`,
        `DESCRIPTION:${slot.topic ?? e.class.name} · ${slot.startTime}-${slot.endTime}`,
        `LOCATION:${slot.room ?? e.class.room ?? ""}`,
        `RRULE:FREQ=WEEKLY;BYDAY=${["SU", "MO", "TU", "WE", "TH", "FR", "SA"][slot.dayOfWeek]}`,
        `END:VEVENT`
      );
    }
  }

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//EduManage//School MS//EN",
    "CALSCALE:GREGORIAN",
    ...events,
    "END:VCALENDAR",
  ].join("\r\n");

  return new NextResponse(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="edumanage.ics"',
    },
  });
}
