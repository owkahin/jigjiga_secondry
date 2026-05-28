"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { scoreToLetter, scoreToProgress } from "@/lib/grades";
import { AttendanceStatus, Role } from "@/lib/types";

function requireAdmin() {
  return requireSession([Role.ADMIN]);
}

export async function createTeacher(data: {
  name: string;
  email: string;
  password: string;
  department: string;
}) {
  await requireAdmin();
  const name = data.name.trim();
  const email = data.email.trim().toLowerCase();
  const department = data.department.trim();
  const password = data.password.trim();

  if (!name || !email || !password) throw new Error("Name, email, and password are required");

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new Error("Email already in use");

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({
    data: {
      email,
      name,
      role: Role.TEACHER,
      passwordHash,
      teacher: { create: { department: department || null } },
    },
  });

  revalidatePath("/teachers");
  revalidatePath("/admin");
  return { ok: true };
}

export async function createStudent(data: {
  name: string;
  email: string;
  password: string;
  gradeLevel: string;
  studentId: string;
}) {
  await requireAdmin();
  const name = data.name.trim();
  const email = data.email.trim().toLowerCase();
  const gradeLevel = data.gradeLevel.trim();
  const studentId = data.studentId.trim();
  const password = data.password.trim();

  if (!name || !email || !password || !gradeLevel || !studentId) {
    throw new Error("Name, email, password, grade level, and student ID are required");
  }

  const existingEmail = await prisma.user.findUnique({ where: { email } });
  if (existingEmail) throw new Error("Email already in use");

  const existingStudentId = await prisma.student.findUnique({ where: { studentId } });
  if (existingStudentId) throw new Error("Student ID already in use");

  const passwordHash = await bcrypt.hash(password, 10);
  
  // Create student user
  const studentUser = await prisma.user.create({
    data: {
      email,
      name,
      role: Role.STUDENT,
      passwordHash,
      student: {
        create: {
          gradeLevel,
          studentId,
          semesterName: "Fall 2026",
          gpa: 4.0,
        },
      },
    },
    include: {
      student: true,
    },
  });

  const student = studentUser.student;
  if (student) {
    // Automatically enroll the new student in all existing classes
    const classes = await prisma.class.findMany();
    for (const c of classes) {
      await prisma.enrollment.create({
        data: {
          studentId: student.id,
          classId: c.id,
          letterGrade: "A",
          progressPercent: 100,
        },
      });
    }
  }

  revalidatePath("/students");
  revalidatePath("/admin");
  revalidatePath("/report");
  return { ok: true };
}

export async function createGradeRecord(data: {
  studentId: string;
  classId: string;
  assessment: string;
  score: number;
  maxScore?: number;
}) {
  await requireAdmin();
  const assessment = data.assessment.trim();
  if (!assessment) throw new Error("Assessment name is required");
  if (data.score < 0 || data.score > (data.maxScore ?? 100)) {
    throw new Error("Score is out of range");
  }

  const maxScore = data.maxScore ?? 100;
  const existing = await prisma.gradeRecord.findFirst({
    where: { studentId: data.studentId, classId: data.classId, assessment },
  });

  if (existing) {
    await prisma.gradeRecord.update({
      where: { id: existing.id },
      data: { score: data.score, maxScore },
    });
  } else {
    await prisma.gradeRecord.create({
      data: {
        studentId: data.studentId,
        classId: data.classId,
        assessment,
        score: data.score,
        maxScore,
      },
    });
  }

  const pct = scoreToProgress(data.score, maxScore);
  await prisma.enrollment.updateMany({
    where: { studentId: data.studentId, classId: data.classId },
    data: { progressPercent: pct, letterGrade: scoreToLetter(pct) },
  });

  revalidatePath("/grades");
  revalidatePath("/admin");
  return { ok: true };
}

export async function createAttendanceRecord(data: {
  studentId: string;
  classId: string;
  dateIso: string;
  status: string;
  checkIn?: string;
  checkOut?: string;
}) {
  await requireAdmin();
  const date = new Date(data.dateIso);
  date.setHours(0, 0, 0, 0);

  const status = data.status as (typeof AttendanceStatus)[keyof typeof AttendanceStatus];
  if (!Object.values(AttendanceStatus).includes(status)) {
    throw new Error("Invalid attendance status");
  }

  await prisma.attendance.upsert({
    where: {
      studentId_classId_date: {
        studentId: data.studentId,
        classId: data.classId,
        date,
      },
    },
    create: {
      studentId: data.studentId,
      classId: data.classId,
      date,
      status,
      checkIn: data.checkIn || (status === AttendanceStatus.PRESENT ? "08:55" : null),
      checkOut: data.checkOut || (status === AttendanceStatus.PRESENT ? "15:30" : null),
    },
    update: {
      status,
      checkIn: data.checkIn || undefined,
      checkOut: data.checkOut || undefined,
    },
  });

  revalidatePath("/attendance");
  revalidatePath("/home");
  revalidatePath("/admin");
  return { ok: true };
}

export async function createScheduleSlot(data: {
  classId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  room?: string;
  topic?: string;
}) {
  await requireAdmin();
  if (data.dayOfWeek < 0 || data.dayOfWeek > 6) throw new Error("Invalid day of week");

  await prisma.scheduleSlot.create({
    data: {
      classId: data.classId,
      dayOfWeek: data.dayOfWeek,
      startTime: data.startTime.trim(),
      endTime: data.endTime.trim(),
      room: data.room?.trim() || null,
      topic: data.topic?.trim() || null,
    },
  });

  revalidatePath("/schedule");
  revalidatePath("/classes");
  revalidatePath("/admin");
  return { ok: true };
}

export async function createClass(data: {
  name: string;
  subject: string;
  teacherId: string;
  room?: string;
  schedule?: string;
}) {
  await requireAdmin();
  const name = data.name.trim();
  const subject = data.subject.trim();
  if (!name || !subject) throw new Error("Class name and subject are required");

  const cls = await prisma.class.create({
    data: {
      name,
      subject,
      teacherId: data.teacherId,
      room: data.room?.trim() || null,
      schedule: data.schedule?.trim() || null,
    },
  });

  revalidatePath("/classes");
  revalidatePath("/schedule");
  revalidatePath("/admin");
  return { ok: true, classId: cls.id };
}
