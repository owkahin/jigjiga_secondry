import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const Role = { ADMIN: "ADMIN", TEACHER: "TEACHER", STUDENT: "STUDENT" } as const;
const Status = { PRESENT: "PRESENT", ABSENT: "ABSENT", LATE: "LATE", EXCUSED: "EXCUSED" } as const;

async function main() {
  await prisma.attendance.deleteMany();
  await prisma.gradeRecord.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.scheduleSlot.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.fine.deleteMany();
  await prisma.feeItem.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.message.deleteMany();
  await prisma.facultyFeedback.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.class.deleteMany();
  await prisma.student.deleteMany();
  await prisma.teacher.deleteMany();
  await prisma.user.deleteMany();

  const hash = (p: string) => bcrypt.hash(p, 10);

  await prisma.user.create({
    data: {
      email: "admin@school.edu",
      name: "Alex Morgan",
      role: Role.ADMIN,
      passwordHash: await hash("admin123"),
    },
  });

  const teacherUser = await prisma.user.create({
    data: {
      email: "teacher@school.edu",
      name: "Dr. Jordan Lee",
      role: Role.TEACHER,
      passwordHash: await hash("teacher123"),
      teacher: { create: { department: "Physics" } },
    },
    include: { teacher: true },
  });

  const teacher2 = await prisma.user.create({
    data: {
      email: "sarah@school.edu",
      name: "Prof. Sarah Chen",
      role: Role.TEACHER,
      passwordHash: await hash("teacher123"),
      teacher: { create: { department: "Mathematics" } },
    },
    include: { teacher: true },
  });

  const emma = await prisma.user.create({
    data: {
      email: "emma@student.edu",
      name: "Alex Johnson",
      role: Role.STUDENT,
      avatarUrl: null,
      passwordHash: await hash("student123"),
      student: {
        create: {
          gradeLevel: "12",
          studentId: "STU-2024-001",
          gpa: 3.92,
          semesterName: "Fall 2026",
          birthday: "March 15, 2008",
          gender: "Male",
          phone: "+1 (555) 123-4567",
          address: "123 Oak Street, Springfield, IL 62701",
          emergencyName: "Maria Johnson",
          emergencyPhone: "+1 (555) 987-6543",
        },
      },
    },
    include: { student: true },
  });

  const students = [emma];
  for (const [name, email, sid, grade, gpa] of [
    ["Liam Brown", "liam@student.edu", "STU-1002", "10", 3.4],
    ["Olivia Davis", "olivia@student.edu", "STU-1003", "11", 3.7],
  ] as const) {
    students.push(
      await prisma.user.create({
        data: {
          email,
          name,
          role: Role.STUDENT,
          passwordHash: await hash("student123"),
          student: { create: { gradeLevel: grade, studentId: sid, gpa } },
        },
        include: { student: true },
      })
    );
  }

  const physics = await prisma.class.create({
    data: {
      name: "Advanced Physics II",
      subject: "Physics",
      room: "Lab 204",
      schedule: "Mon/Wed/Fri",
      teacherId: teacherUser.teacher!.id,
      scheduleSlots: {
        create: [
          { dayOfWeek: 1, startTime: "09:00", endTime: "10:30", room: "Lab 204", topic: "Quantum Mechanics" },
          { dayOfWeek: 3, startTime: "09:00", endTime: "10:30", room: "Lab 204", topic: "Wave Functions" },
          { dayOfWeek: 5, startTime: "11:00", endTime: "12:30", room: "Lab 204", topic: "Lab Practical" },
        ],
      },
    },
  });

  const math = await prisma.class.create({
    data: {
      name: "Advanced Mathematics",
      subject: "Mathematics",
      room: "B-204",
      schedule: "Tue/Thu",
      teacherId: teacher2.teacher!.id,
      scheduleSlots: {
        create: [
          { dayOfWeek: 2, startTime: "10:00", endTime: "11:30", room: "B-204", topic: "Calculus III" },
          { dayOfWeek: 4, startTime: "10:00", endTime: "11:30", room: "B-204", topic: "Linear Algebra" },
        ],
      },
    },
  });

  const history = await prisma.class.create({
    data: {
      name: "World History",
      subject: "History",
      room: "C-101",
      schedule: "Mon/Wed",
      teacherId: teacher2.teacher!.id,
    },
  });

  const enrollData = [
    { student: emma.student!, grades: ["A+", "A", "B+"], progress: [92, 88, 84] },
    { student: students[1].student!, grades: ["B", "B+", "B"], progress: [82, 85, 80] },
    { student: students[2].student!, grades: ["A", "A-", "A"], progress: [90, 87, 91] },
  ];

  for (const e of enrollData) {
    for (const [cls, letter, pct] of [
      [physics, e.grades[0], e.progress[0]],
      [math, e.grades[1], e.progress[1]],
      [history, e.grades[2], e.progress[2]],
    ] as const) {
      await prisma.enrollment.create({
        data: {
          studentId: e.student.id,
          classId: cls.id,
          letterGrade: letter,
          progressPercent: pct,
        },
      });
    }
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let d = 0; d < 28; d++) {
    const date = new Date(today);
    date.setDate(date.getDate() - d);
    const day = date.getDay();
    if (day === 0 || day === 6) continue;
    const status =
      d === 3 ? Status.ABSENT : d === 7 ? Status.EXCUSED : d === 5 ? Status.LATE : Status.PRESENT;
    await prisma.attendance.create({
      data: {
        date,
        status,
        studentId: emma.student!.id,
        classId: physics.id,
        checkIn: status === Status.PRESENT || status === Status.LATE ? "08:55" : null,
        checkOut: status === Status.PRESENT || status === Status.LATE ? "15:30" : null,
      },
    });
  }

  await prisma.gradeRecord.createMany({
    data: [
      { studentId: emma.student!.id, classId: physics.id, assessment: "Midterm Exam", score: 92, maxScore: 100 },
      { studentId: emma.student!.id, classId: math.id, assessment: "Midterm Exam", score: 88, maxScore: 100 },
    ],
  });

  await prisma.announcement.createMany({
    data: [
      { title: "Midterm Schedule Released", body: "Check your schedule for exam dates next week." },
      { title: "Science Fair Registration", body: "Register by Friday to participate in the annual fair." },
      { title: "Library Hours Extended", body: "Library open until 9 PM during exam period." },
    ],
  });

  await prisma.feeItem.createMany({
    data: [
      { studentId: emma.student!.id, label: "Tuition Fee", amount: 2500, status: "PARTIAL", dueDate: new Date("2026-06-01") },
      { studentId: emma.student!.id, label: "Library Fee", amount: 150, status: "PAID", dueDate: new Date("2026-05-01") },
      { studentId: emma.student!.id, label: "Lab Fee", amount: 200, status: "UNPAID", dueDate: new Date("2026-06-15") },
    ],
  });

  await prisma.fine.createMany({
    data: [
      { studentId: emma.student!.id, reason: "Late library book return", amount: 50, status: "PAID", issuedAt: new Date("2026-05-10") },
      { studentId: emma.student!.id, reason: "Uniform code violation", amount: 100, status: "UNPAID", issuedAt: new Date("2026-05-20") },
    ],
  });

  await prisma.payment.createMany({
    data: [
      { studentId: emma.student!.id, label: "Fee Payment: Library Fee", amount: 150, paymentMethod: "CASH", status: "APPROVED", paidAt: new Date("2026-04-28") },
      { studentId: emma.student!.id, label: "Fee Payment: Tuition Fee", amount: 1250, paymentMethod: "BANK", transactionId: "TXN987654321", status: "APPROVED", paidAt: new Date("2026-04-10") },
      { studentId: emma.student!.id, label: "Fine Payment: Late library book return", amount: 50, paymentMethod: "TELEBIRR", transactionId: "T20260510A", status: "APPROVED", paidAt: new Date("2026-05-10") },
      { studentId: emma.student!.id, label: "Fee Payment: Lab Fee", amount: 200, paymentMethod: "EBIRR", transactionId: "EB88887777", status: "PENDING", paidAt: new Date("2026-05-25") },
    ],
  });

  await prisma.assignment.createMany({
    data: [
      { studentId: emma.student!.id, classId: physics.id, title: "Lab Report #4", dueDate: new Date("2026-05-28"), status: "PENDING" },
      { studentId: emma.student!.id, classId: math.id, title: "Problem Set 12", dueDate: new Date("2026-05-25"), status: "PENDING" },
      { studentId: emma.student!.id, classId: math.id, title: "Quiz Review", dueDate: new Date("2026-05-24"), status: "DONE" },
    ],
  });

  await prisma.message.createMany({
    data: [
      {
        fromUserId: teacherUser.id,
        toUserId: emma.id,
        subject: "Physics Lab Reminder",
        body: "Please bring your lab notebook tomorrow for the practical session.",
        read: false,
      },
      {
        fromUserId: teacher2.id,
        toUserId: emma.id,
        subject: "Assignment Feedback",
        body: "Great work on the last problem set. See my notes in the portal.",
        read: true,
      },
      {
        fromUserId: teacherUser.id,
        toUserId: emma.id,
        subject: "Parent-Teacher Meeting",
        body: "Scheduling optional meeting slots for next week.",
        read: false,
      },
    ],
  });

  await prisma.facultyFeedback.create({
    data: {
      studentId: emma.student!.id,
      teacherId: teacherUser.teacher!.id,
      rating: "Excellent",
      content:
        "Alex demonstrates exceptional analytical skills and consistent participation. A top performer in Advanced Physics II.",
    },
  });

  console.log("EduManage seed complete.");
  console.log("Student: emma@student.edu / student123 (Alex Johnson)");
  console.log("Teacher: teacher@school.edu / teacher123");
  console.log("Admin: admin@school.edu / admin123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
