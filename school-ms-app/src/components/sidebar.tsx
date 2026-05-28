"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  LogOut,
  School,
} from "lucide-react";
import type { Role } from "@/lib/types";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["ADMIN", "TEACHER", "STUDENT"] as Role[] },
  { href: "/students", label: "Students", icon: Users, roles: ["ADMIN", "TEACHER"] as Role[] },
  { href: "/teachers", label: "Teachers", icon: GraduationCap, roles: ["ADMIN"] as Role[] },
  { href: "/classes", label: "Classes", icon: BookOpen, roles: ["ADMIN", "TEACHER", "STUDENT"] as Role[] },
  { href: "/attendance", label: "Attendance", icon: ClipboardCheck, roles: ["ADMIN", "TEACHER"] as Role[] },
];

type SidebarProps = {
  userName: string;
  userRole: Role;
};

export function Sidebar({ userName, userRole }: SidebarProps) {
  const pathname = usePathname();
  const items = navItems.filter((item) => item.roles.includes(userRole));

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-slate-900 text-white">
      <div className="flex items-center gap-3 border-b border-slate-700 px-6 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500">
          <School className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold">School MS</p>
          <p className="text-xs text-slate-400">Management System</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-indigo-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-700 px-4 py-4">
        <p className="truncate text-sm font-medium">{userName}</p>
        <p className="text-xs capitalize text-slate-400">{userRole.toLowerCase()}</p>
        <form action="/api/auth/logout" method="POST" className="mt-3">
          <button
            type="submit"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
