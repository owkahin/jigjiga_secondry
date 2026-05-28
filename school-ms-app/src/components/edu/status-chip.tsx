const map: Record<string, string> = {
  PRESENT: "bg-emerald-100 text-emerald-700",
  ABSENT: "bg-rose-100 text-rose-700",
  LATE: "bg-amber-100 text-amber-700",
  EXCUSED: "bg-slate-100 text-slate-600",
  PAID: "bg-emerald-100 text-emerald-700",
  UNPAID: "bg-rose-100 text-rose-700",
  PARTIAL: "bg-amber-100 text-amber-700",
  PENDING: "bg-amber-100 text-amber-700",
  APPROVED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-rose-100 text-rose-700",
  BANK: "bg-blue-100 text-blue-700",
  EBIRR: "bg-violet-100 text-violet-700",
  TELEBIRR: "bg-sky-100 text-sky-700",
  CASH: "bg-slate-100 text-slate-600",
  DONE: "bg-emerald-100 text-emerald-700",
};

export function StatusChip({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${map[status] ?? "bg-slate-100 text-slate-600"}`}
    >
      {status.toLowerCase()}
    </span>
  );
}
