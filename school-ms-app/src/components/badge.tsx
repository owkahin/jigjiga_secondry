import type { AttendanceStatus } from "@/lib/types";

const statusStyles: Record<AttendanceStatus, string> = {
  PRESENT: "bg-emerald-100 text-emerald-700",
  ABSENT: "bg-rose-100 text-rose-700",
  LATE: "bg-amber-100 text-amber-700",
  EXCUSED: "bg-slate-100 text-slate-700",
};

export function StatusBadge({ status }: { status: string }) {
  const style =
    statusStyles[status as AttendanceStatus] ?? "bg-slate-100 text-slate-700";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${style}`}
    >
      {status.toLowerCase()}
    </span>
  );
}

export function RoleBadge({ role }: { role: string }) {
  const styles: Record<string, string> = {
    ADMIN: "bg-violet-100 text-violet-700",
    TEACHER: "bg-blue-100 text-blue-700",
    STUDENT: "bg-teal-100 text-teal-700",
  };
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${styles[role] ?? "bg-slate-100 text-slate-700"}`}
    >
      {role.toLowerCase()}
    </span>
  );
}
