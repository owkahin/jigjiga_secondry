import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft, MapPin, User, Users, ClipboardCheck, GraduationCap, Percent, BookOpen } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Role } from "@/lib/types";
import { attendancePercent } from "@/lib/student";
import { formatDate } from "@/lib/format";

export default async function ClassViewPage({
  searchParams,
}: {
  searchParams: Promise<{ classId?: string }>;
}) {
  const session = await requireSession([Role.ADMIN, Role.TEACHER]);
  const params = await searchParams;
  const classId = params.classId;

  if (!classId) {
    redirect("/classes");
  }

  // Verify class exists and belongs to the teacher if role is TEACHER
  const classWhere =
    session.role === Role.TEACHER
      ? { id: classId, teacher: { userId: session.userId } }
      : { id: classId };

  const classData = await prisma.class.findFirst({
    where: classWhere,
    include: {
      teacher: { include: { user: true } },
      enrollments: {
        include: {
          student: {
            include: {
              user: true,
              attendances: {
                where: { classId: classId },
              },
            },
          },
        },
      },
    },
  });

  if (!classData) {
    redirect("/classes");
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Today's attendance records for this class
  const todayAttendance = await prisma.attendance.findMany({
    where: { classId: classData.id, date: today },
  });

  const todayStatusByStudent = new Map<string, string>();
  for (const record of todayAttendance) {
    todayStatusByStudent.set(record.studentId, record.status);
  }

  const students = classData.enrollments.map((e) => {
    const student = e.student;
    // Calculate overall attendance for this specific class
    const classAttendances = student.attendances;
    const totalAttendance = classAttendances.length;
    const presentAttendance = classAttendances.filter(
      (a) => a.status === "PRESENT" || a.status === "LATE"
    ).length;
    const pct = totalAttendance > 0 ? attendancePercent(presentAttendance, totalAttendance) : 100;

    const todayStatus = todayStatusByStudent.get(student.id) || "NOT_MARKED";

    return {
      id: student.id,
      name: student.user.name,
      studentId: student.studentId,
      gpa: student.gpa,
      progressPercent: e.progressPercent,
      letterGrade: e.letterGrade,
      attendancePercent: pct,
      todayStatus,
    };
  });

  // Calculate statistics
  const totalEnrolled = students.length;
  const presentCount = students.filter(
    (s) => s.todayStatus === "PRESENT" || s.todayStatus === "LATE"
  ).length;
  const absentCount = students.filter((s) => s.todayStatus === "ABSENT").length;
  const excusedCount = students.filter((s) => s.todayStatus === "EXCUSED").length;
  const notMarkedCount = students.filter((s) => s.todayStatus === "NOT_MARKED").length;

  return (
    <div className="space-y-5 pb-8">
      <div className="flex items-center justify-between">
        <Link href="/classes" className="inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
          <ChevronLeft className="h-4 w-4" /> Back to classes
        </Link>
        <Link
          href={`/attendance/mark?classId=${classData.id}`}
          className="inline-flex items-center gap-1.5 rounded-xl bg-edu-navy px-4 py-2 text-xs font-bold text-white hover:bg-edu-navy/90 transition-colors shadow-sm"
        >
          <ClipboardCheck className="h-4 w-4" /> Mark Attendance
        </Link>
      </div>

      <div className="edu-gradient-header edu-hero-bleed rounded-3xl px-5 py-6">
        <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white uppercase tracking-wide">
          {classData.subject}
        </span>
        <h1 className="mt-2 text-2xl font-bold text-white">{classData.name}</h1>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-blue-100">
          <span className="flex items-center gap-1.5">
            <User className="h-4 w-4 shrink-0 text-blue-200" />
            {classData.teacher.user.name}
          </span>
          {classData.room && (
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 shrink-0 text-blue-200" />
              Room {classData.room}
            </span>
          )}
          {classData.schedule && (
            <span className="flex items-center gap-1.5">
              <BookOpen className="h-4 w-4 shrink-0 text-blue-200" />
              {classData.schedule}
            </span>
          )}
        </div>
      </div>

      {/* Roster & Today's Attendance Overview */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="edu-card p-4 text-center">
          <p className="text-2xl font-bold text-slate-800">{totalEnrolled}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Total Enrolled</p>
        </div>
        <div className="edu-card p-4 text-center">
          <p className="text-2xl font-bold text-emerald-600">{presentCount}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Present Today</p>
        </div>
        <div className="edu-card p-4 text-center">
          <p className="text-2xl font-bold text-rose-600">{absentCount}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Absent Today</p>
        </div>
        <div className="edu-card p-4 text-center">
          <p className="text-2xl font-bold text-amber-500">{notMarkedCount}</p>
          <p className="text-xs text-slate-500 font-medium mt-1">Not Marked Yet</p>
        </div>
      </div>

      {/* Student List */}
      <div>
        <div className="flex items-center justify-between px-1 mb-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Users className="h-4 w-4 text-edu-navy" />
            Class Roster ({totalEnrolled} students)
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Today: {formatDate(today, { month: "short", day: "numeric", year: "numeric" })}
          </span>
        </div>

        <div className="space-y-3">
          {students.map((s) => {
            const initials = s.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2);

            let todayBadge = "";
            let todayText = "";
            if (s.todayStatus === "PRESENT") {
              todayBadge = "bg-emerald-50 border border-emerald-200 text-emerald-700";
              todayText = "Present";
            } else if (s.todayStatus === "LATE") {
              todayBadge = "bg-amber-50 border border-amber-200 text-amber-700";
              todayText = "Late";
            } else if (s.todayStatus === "ABSENT") {
              todayBadge = "bg-rose-50 border border-rose-200 text-rose-700";
              todayText = "Absent";
            } else if (s.todayStatus === "EXCUSED") {
              todayBadge = "bg-slate-50 border border-slate-200 text-slate-600";
              todayText = "Excused";
            } else {
              todayBadge = "border border-dashed border-slate-200 text-slate-400 bg-transparent";
              todayText = "Not marked";
            }

            return (
              <div key={s.id} className="edu-card flex flex-col p-4 sm:flex-row sm:items-center sm:justify-between gap-4 hover:border-slate-300 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-edu-blue-light text-xs font-bold text-edu-navy">
                    {initials}
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{s.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">ID: {s.studentId}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 sm:justify-end">
                  {/* Subject Grade */}
                  {s.letterGrade && (
                    <div className="text-left sm:text-right">
                      <p className="text-[10px] uppercase font-bold text-slate-400">Class Grade</p>
                      <p className="text-xs font-semibold text-slate-700 mt-0.5">
                        {s.letterGrade} ({s.progressPercent}%)
                      </p>
                    </div>
                  )}

                  {/* Attendance Rate */}
                  <div className="text-left sm:text-right">
                    <p className="text-[10px] uppercase font-bold text-slate-400">Attendance Rate</p>
                    <p className={`text-xs font-semibold mt-0.5 ${s.attendancePercent >= 90 ? "text-emerald-600" : s.attendancePercent >= 80 ? "text-amber-600" : "text-rose-600"}`}>
                      {s.attendancePercent.toFixed(1)}%
                    </p>
                  </div>

                  {/* Today's Status */}
                  <div className="text-left sm:text-right min-w-[90px]">
                    <p className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">Today</p>
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${todayBadge}`}>
                      {todayText}
                    </span>
                  </div>

                  <Link
                    href={`/report?studentId=${s.id}`}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors sm:self-center"
                  >
                    View Report
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {students.length === 0 && (
          <div className="edu-card p-8 text-center">
            <Users className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm text-slate-500">No students are currently enrolled in this class.</p>
          </div>
        )}
      </div>
    </div>
  );
}
