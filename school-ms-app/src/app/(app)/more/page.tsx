import Link from "next/link";
import {
  User,
  DollarSign,
  Mail,
  Users,
  FileText,
  LogOut,
  Megaphone,
  BookOpen,
  GraduationCap,
  Settings,
  HelpCircle,
  PenSquare,
  Building2,
  ClipboardList,
  Calendar,
  Shield,
  UserPlus,
} from "lucide-react";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Role } from "@/lib/types";
import { MoreLink } from "@/components/edu/more-link";

export default async function MorePage() {
  const session = await requireSession();
  const role = session.role as Role;

  const unread = await prisma.message.count({
    where: { toUserId: session.userId, read: false },
  });

  const pendingAssignments =
    role === Role.STUDENT
      ? await prisma.assignment.count({
          where: {
            student: { userId: session.userId },
            status: "PENDING",
          },
        })
      : 0;

  const sections: { title: string; items: Parameters<typeof MoreLink>[0][] }[] = [];

  if (role === Role.STUDENT) {
    sections.push(
      {
        title: "Account",
        items: [
          { href: "/profile", label: "My profile", icon: User },
          { href: "/settings", label: "Settings", icon: Settings, subtitle: "Notifications & preferences" },
        ],
      },
      {
        title: "Academic",
        items: [
          { href: "/announcements", label: "Announcements", icon: Megaphone },
          {
            href: "/assignments",
            label: "Assignments",
            icon: ClipboardList,
            badge: pendingAssignments,
            subtitle: pendingAssignments ? `${pendingAssignments} pending` : undefined,
          },
          { href: "/classes", label: "My classes", icon: BookOpen },
          { href: "/schedule", label: "Schedule", icon: Calendar },
          { href: "/fees", label: "Fee management", icon: DollarSign },
        ],
      },
      {
        title: "Communication",
        items: [
          {
            href: "/inbox",
            label: "Inbox",
            icon: Mail,
            badge: unread,
            subtitle: unread ? `${unread} unread` : "Messages from faculty",
          },
          { href: "/help", label: "Help & support", icon: HelpCircle },
        ],
      }
    );
  } else {
    sections.push(
      {
        title: "Account",
        items: [
          { href: "/profile", label: "My profile", icon: User },
          { href: "/settings", label: "Settings", icon: Settings },
        ],
      },
      {
        title: "Teaching",
        items: [
          { href: "/attendance/mark", label: "Mark attendance", icon: FileText },
          { href: "/grades/entry", label: "Grade entry", icon: GraduationCap },
          { href: "/classes", label: "My classes", icon: BookOpen },
          { href: "/schedule", label: "Schedule", icon: Calendar },
        ],
      },
      {
        title: "People & reports",
        items: [
          { href: "/students", label: "Student directory", icon: Users },
          ...(role === Role.ADMIN
            ? [{ href: "/teachers", label: "Faculty directory", icon: Building2 }]
            : []),
          { href: "/report", label: "Student report", icon: FileText },
        ],
      },
      ...(role === Role.ADMIN
        ? [
            {
              title: "Administration",
              items: [
                {
                  href: "/admin",
                  label: "Admin panel",
                  icon: Shield,
                  subtitle: "Create students, teachers, grades, attendance, schedule",
                },
                { href: "/admin/students/new", label: "Add student", icon: UserPlus },
                { href: "/admin/teachers/new", label: "Add teacher", icon: UserPlus },
                { href: "/admin/grades/new", label: "Add grade", icon: GraduationCap },
                { href: "/admin/attendance/new", label: "Add attendance", icon: FileText },
                { href: "/admin/schedule/new", label: "Add schedule", icon: Calendar },
              ],
            },
          ]
        : []),
      {
        title: "Communication",
        items: [
          {
            href: "/inbox",
            label: "Inbox",
            icon: Mail,
            badge: unread,
          },
          { href: "/inbox/compose", label: "Compose message", icon: PenSquare, subtitle: "Message a student" },
          { href: "/announcements", label: "Announcements", icon: Megaphone },
          { href: "/help", label: "Help & support", icon: HelpCircle },
        ],
      }
    );
  }

  return (
    <div className="space-y-5">
      <div className="edu-gradient-header edu-hero-bleed edu-hero-bleed-top rounded-b-3xl px-5 pb-5 pt-2">
        <h1 className="text-xl font-bold text-white">More</h1>
        <p className="text-sm text-blue-100">{session.name}</p>
        <p className="mt-0.5 text-xs capitalize text-blue-200/80">{role.toLowerCase()}</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
              {section.title}
            </h2>
            <div className="edu-card divide-y divide-slate-100 overflow-hidden">
              {section.items.map((item) => (
                <MoreLink key={item.href} {...item} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <form action="/api/auth/logout" method="POST">
        <button
          type="submit"
          className="edu-card flex w-full items-center justify-center gap-2 p-4 text-sm font-semibold text-rose-600"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </form>
    </div>
  );
}
