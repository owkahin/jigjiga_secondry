import Link from "next/link";
import { ChevronLeft, UserPlus, GraduationCap, ClipboardCheck, Calendar, Receipt, AlertTriangle, Landmark } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { Role } from "@/lib/types";
import { MoreLink } from "@/components/edu/more-link";

export default async function AdminPage() {
  await requireSession([Role.ADMIN]);

  const tools = [
    {
      href: "/admin/students/new",
      label: "Add student",
      subtitle: "Create student login & profile",
      icon: UserPlus,
    },
    {
      href: "/admin/teachers/new",
      label: "Add teacher",
      subtitle: "Create faculty account",
      icon: UserPlus,
    },
    {
      href: "/admin/grades/new",
      label: "Add grade",
      subtitle: "Record assessment score",
      icon: GraduationCap,
    },
    {
      href: "/admin/attendance/new",
      label: "Add attendance",
      subtitle: "Log student attendance",
      icon: ClipboardCheck,
    },
    {
      href: "/admin/schedule/new",
      label: "Add schedule",
      subtitle: "Class time slot or new class",
      icon: Calendar,
    },
    {
      href: "/admin/payments",
      label: "Review payments",
      subtitle: "Verify student payment receipts",
      icon: Receipt,
    },
    {
      href: "/admin/fees/new",
      label: "Assign monthly fee",
      subtitle: "Bill a tuition fee (default 2500 ETB)",
      icon: Landmark,
    },
    {
      href: "/admin/fines/new",
      label: "Assign fine",
      subtitle: "Issue fine to a student",
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="space-y-5">
      <Link href="/more" className="inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back
      </Link>

      <div className="edu-gradient-header edu-hero-bleed rounded-3xl px-5 py-5">
        <h1 className="text-xl font-bold text-white">Administration</h1>
        <p className="text-sm text-blue-100">Create teachers, grades, attendance & schedule</p>
      </div>

      <div className="edu-card divide-y divide-slate-100 overflow-hidden">
        {tools.map((item) => (
          <MoreLink key={item.href} {...item} />
        ))}
      </div>
    </div>
  );
}
