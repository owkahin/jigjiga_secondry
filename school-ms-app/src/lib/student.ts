import { prisma } from "@/lib/db";
import type { SessionPayload } from "@/lib/auth";

export async function getStudentForSession(session: SessionPayload) {
  if (session.role !== "STUDENT") return null;
  return prisma.student.findUnique({
    where: { userId: session.userId },
    include: { user: true },
  });
}

export function attendancePercent(present: number, total: number) {
  if (!total) return 0;
  return Math.round((present / total) * 1000) / 10;
}

export function formatTime12(time: string) {
  const [h, m] = time.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${m.toString().padStart(2, "0")} ${period}`;
}
