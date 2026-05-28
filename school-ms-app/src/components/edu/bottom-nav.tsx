"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ClipboardCheck, GraduationCap, Calendar, LayoutGrid } from "lucide-react";
import type { Role } from "@/lib/types";

const studentNav = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/attendance", label: "Attendance", icon: ClipboardCheck },
  { href: "/grades", label: "Grades", icon: GraduationCap },
  { href: "/schedule", label: "Schedule", icon: Calendar },
  { href: "/more", label: "More", icon: LayoutGrid },
];

const teacherNav = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/attendance", label: "Attendance", icon: ClipboardCheck },
  { href: "/grades", label: "Grades", icon: GraduationCap },
  { href: "/schedule", label: "Schedule", icon: Calendar },
  { href: "/more", label: "More", icon: LayoutGrid },
];

export function BottomNav({ role }: { role: Role }) {
  const pathname = usePathname();
  const items = role === "STUDENT" ? studentNav : teacherNav; // ADMIN & TEACHER

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden">
      <div className="mx-auto flex max-w-2xl items-center justify-around px-2 py-2 safe-bottom">
        {items.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href ||
            (href !== "/home" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] font-medium transition-colors ${
                active ? "text-edu-navy" : "text-slate-400"
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? "text-edu-navy" : ""}`} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
