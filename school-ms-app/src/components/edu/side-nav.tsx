"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  ClipboardCheck,
  GraduationCap,
  Calendar,
  LayoutGrid,
} from "lucide-react";
import type { Role } from "@/lib/types";

const navItems = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/attendance", label: "Attendance", icon: ClipboardCheck },
  { href: "/grades", label: "Grades", icon: GraduationCap },
  { href: "/schedule", label: "Schedule", icon: Calendar },
  { href: "/more", label: "More", icon: LayoutGrid },
];

export function SideNav({ role, userName }: { role: Role; userName: string }) {
  const pathname = usePathname();
  const firstName = userName.split(" ")[0];

  return (
    <aside className="hidden md:flex md:w-20 md:shrink-0 md:flex-col lg:w-64">
      <div className="sticky top-0 flex h-screen flex-col border-r border-slate-200 bg-white">
        <div className="edu-gradient-header px-4 py-5 lg:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <div className="hidden min-w-0 lg:block">
              <p className="truncate text-sm font-bold text-white">EduManage</p>
              <p className="truncate text-xs text-blue-100">Hi, {firstName}</p>
            </div>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-2 lg:p-3">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active =
              pathname === href || (href !== "/home" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                title={label}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors lg:px-4 ${
                  active
                    ? "bg-edu-blue-light text-edu-navy"
                    : "text-slate-600 hover:bg-slate-50 hover:text-edu-navy"
                }`}
              >
                <Icon className={`h-5 w-5 shrink-0 ${active ? "text-edu-navy" : ""}`} />
                <span className="hidden lg:inline">{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden border-t border-slate-100 p-4 lg:block">
          <p className="truncate text-xs font-medium text-slate-900">{userName}</p>
          <p className="text-[10px] capitalize text-slate-400">{role.toLowerCase()}</p>
        </div>
      </div>
    </aside>
  );
}
