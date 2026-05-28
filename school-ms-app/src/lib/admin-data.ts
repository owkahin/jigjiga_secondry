import { prisma } from "@/lib/db";

export async function getAdminFormOptions() {
  const [students, classes, teachers] = await Promise.all([
    prisma.student.findMany({
      include: { user: true },
      orderBy: { user: { name: "asc" } },
    }),
    prisma.class.findMany({ orderBy: { name: "asc" } }),
    prisma.teacher.findMany({
      include: { user: true },
      orderBy: { user: { name: "asc" } },
    }),
  ]);

  return {
    students: students.map((s) => ({
      id: s.id,
      name: s.user.name,
      studentId: s.studentId,
    })),
    classes: classes.map((c) => ({ id: c.id, name: c.name })),
    teachers: teachers.map((t) => ({ id: t.id, name: t.user.name })),
  };
}
