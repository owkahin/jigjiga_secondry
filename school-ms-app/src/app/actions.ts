"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { AttendanceStatus, Role } from "@/lib/types";

export async function submitAttendance(
  classId: string,
  dateIso: string,
  records: { studentId: string; status: string }[]
) {
  const session = await requireSession([Role.ADMIN, Role.TEACHER]);
  const date = new Date(dateIso);
  date.setHours(0, 0, 0, 0);

  if (session.role === Role.TEACHER) {
    const cls = await prisma.class.findFirst({
      where: { id: classId, teacher: { userId: session.userId } },
    });
    if (!cls) throw new Error("Unauthorized");
  }

  for (const { studentId, status } of records) {
    await prisma.attendance.upsert({
      where: {
        studentId_classId_date: { studentId, classId, date },
      },
      create: {
        studentId,
        classId,
        date,
        status,
        checkIn: status === AttendanceStatus.PRESENT ? "08:55" : null,
        checkOut: status === AttendanceStatus.PRESENT ? "15:30" : null,
      },
      update: { status },
    });
  }

  revalidatePath("/attendance");
  revalidatePath("/home");
  return { ok: true };
}

export async function submitGrades(
  classId: string,
  assessment: string,
  entries: { studentId: string; score: number }[]
) {
  const session = await requireSession([Role.ADMIN, Role.TEACHER]);

  if (session.role === Role.TEACHER) {
    const cls = await prisma.class.findFirst({
      where: { id: classId, teacher: { userId: session.userId } },
    });
    if (!cls) throw new Error("Unauthorized");
  }

  for (const { studentId, score } of entries) {
    const existing = await prisma.gradeRecord.findFirst({
      where: { studentId, classId, assessment },
    });
    if (existing) {
      await prisma.gradeRecord.update({
        where: { id: existing.id },
        data: { score },
      });
    } else {
      await prisma.gradeRecord.create({
        data: { studentId, classId, assessment, score, maxScore: 100 },
      });
    }

    const { scoreToLetter, scoreToProgress } = await import("@/lib/grades");
    const pct = scoreToProgress(score, 100);
    const letter = scoreToLetter(pct);

    await prisma.enrollment.updateMany({
      where: { studentId, classId },
      data: { progressPercent: pct, letterGrade: letter },
    });
  }

  revalidatePath("/grades");
  return { ok: true };
}

export async function markMessageRead(messageId: string) {
  const session = await requireSession();
  const msg = await prisma.message.findUnique({ where: { id: messageId } });
  if (!msg || msg.toUserId !== session.userId) throw new Error("Unauthorized");
  await prisma.message.update({ where: { id: messageId }, data: { read: true } });
  revalidatePath("/inbox");
  return { ok: true };
}

export async function markReadFormAction(formData: FormData) {
  const messageId = formData.get("messageId");
  if (typeof messageId === "string") await markMessageRead(messageId);
}

export async function sendMessage(data: {
  toUserId: string;
  subject: string;
  body: string;
}) {
  const session = await requireSession([Role.ADMIN, Role.TEACHER]);
  const { toUserId, subject, body } = data;
  if (!subject.trim() || !body.trim()) throw new Error("Subject and message are required");

  const recipient = await prisma.user.findUnique({
    where: { id: toUserId },
    include: { student: true },
  });
  if (!recipient?.student) throw new Error("Invalid recipient");

  await prisma.message.create({
    data: {
      fromUserId: session.userId,
      toUserId,
      subject: subject.trim(),
      body: body.trim(),
    },
  });

  revalidatePath("/inbox");
  return { ok: true };
}

export async function createAnnouncement(data: { title: string; body: string }) {
  await requireSession([Role.ADMIN]);
  const { title, body } = data;
  if (!title.trim() || !body.trim()) throw new Error("Title and body are required");

  await prisma.announcement.create({
    data: { title: title.trim(), body: body.trim() },
  });

  revalidatePath("/announcements");
  revalidatePath("/home");
  return { ok: true };
}
