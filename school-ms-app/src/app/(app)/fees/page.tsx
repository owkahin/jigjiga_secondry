import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getStudentForSession } from "@/lib/student";
import { StatusChip } from "@/components/edu/status-chip";
import { Role } from "@/lib/types";
import { Receipt, AlertCircle, CreditCard, ChevronRight, CheckCircle2 } from "lucide-react";

export default async function FeesPage() {
  const session = await requireSession();

  if (session.role !== Role.STUDENT) {
    return (
      <div className="edu-card p-6 text-center text-sm text-slate-500">
        Fee management is available for student accounts.
      </div>
    );
  }

  const student = await getStudentForSession(session);
  if (!student) return null;

  const [fees, fines, payments] = await Promise.all([
    prisma.feeItem.findMany({ where: { studentId: student.id }, orderBy: { dueDate: "asc" } }),
    prisma.fine.findMany({ where: { studentId: student.id }, orderBy: { issuedAt: "desc" } }),
    prisma.payment.findMany({
      where: { studentId: student.id },
      orderBy: { paidAt: "desc" },
    }),
  ]);

  // Calculate totals
  const unpaidFeesTotal = fees
    .filter((f) => f.status !== "PAID")
    .reduce((sum, f) => sum + f.amount, 0);

  const unpaidFinesTotal = fines
    .filter((f) => f.status === "UNPAID")
    .reduce((sum, f) => sum + f.amount, 0);

  const totalOutstanding = unpaidFeesTotal + unpaidFinesTotal;

  // Helper to check if a specific item has a pending payment
  const isFeePending = (feeLabel: string) => {
    return payments.some(
      (p) => p.status === "PENDING" && p.label === `Fee Payment: ${feeLabel}`
    );
  };

  const isFinePending = (fineReason: string) => {
    return payments.some(
      (p) => p.status === "PENDING" && p.label === `Fine Payment: ${fineReason}`
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Hero Stats */}
      <div className="edu-gradient-header edu-hero-bleed edu-hero-bleed-top rounded-b-3xl px-6 pb-8 pt-4 text-white shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">Total Outstanding Balance</p>
        <p className="mt-2 text-4xl font-extrabold tracking-tight">
          {totalOutstanding.toLocaleString("en-US")} <span className="text-xl font-normal text-blue-200">ETB</span>
        </p>
        <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-white/10 p-4 backdrop-blur-md">
          <div>
            <p className="text-xs text-blue-100">Tuition & Fees</p>
            <p className="text-lg font-bold">{unpaidFeesTotal.toLocaleString("en-US")} ETB</p>
          </div>
          <div className="border-l border-white/20 pl-4">
            <p className="text-xs text-blue-100">Fines & Penalties</p>
            <p className="text-lg font-bold">{unpaidFinesTotal.toLocaleString("en-US")} ETB</p>
          </div>
        </div>
      </div>

      {/* Main Section */}
      <div className="space-y-6">
        {/* Fees Breakdown */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-edu-navy" />
              School Fees
            </h2>
            <span className="text-xs font-medium text-slate-500">{fees.length} items</span>
          </div>

          {fees.length === 0 ? (
            <div className="edu-card p-6 text-center text-sm text-slate-400">
              No school fees assigned to your account.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {fees.map((f) => {
                const pending = isFeePending(f.label);
                return (
                  <div key={f.id} className="edu-card p-5 relative overflow-hidden flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold text-slate-900 text-base">{f.label}</h3>
                          <p className="text-xs text-slate-500 mt-0.5">Due {new Date(f.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-extrabold text-slate-900 text-lg">{f.amount.toLocaleString()} ETB</p>
                          <StatusChip status={pending ? "PENDING" : f.status} />
                        </div>
                      </div>

                      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${f.status === "PAID" ? "w-full bg-emerald-500" : f.status === "PARTIAL" ? "w-1/2 bg-amber-500" : "w-0"}`}
                        />
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-50 flex items-center justify-end">
                      {f.status === "PAID" ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                          <CheckCircle2 className="h-4 w-4" /> Paid
                        </span>
                      ) : pending ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-lg">
                          <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                          Pending Approval
                        </span>
                      ) : (
                        <Link
                          href={`/fees/pay?type=FEE&id=${f.id}`}
                          className="inline-flex items-center gap-1 rounded-xl bg-edu-navy px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-edu-navy/95 transition-all"
                        >
                          Pay Fee <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Fines Breakdown */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-rose-500" />
              Fines & Penalties
            </h2>
            <span className="text-xs font-medium text-slate-500">{fines.length} items</span>
          </div>

          {fines.length === 0 ? (
            <div className="edu-card p-6 text-center text-sm text-slate-400">
              No outstanding fines. Good job!
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {fines.map((f) => {
                const pending = isFinePending(f.reason);
                return (
                  <div key={f.id} className="edu-card p-5 relative overflow-hidden flex flex-col justify-between border-l-4 border-rose-500">
                    <div>
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold text-slate-900 text-base">{f.reason}</h3>
                          <p className="text-xs text-slate-500 mt-0.5">Issued {new Date(f.issuedAt).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-extrabold text-slate-900 text-lg">{f.amount.toLocaleString()} ETB</p>
                          <StatusChip status={pending ? "PENDING" : f.status} />
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-50 flex items-center justify-end">
                      {f.status === "PAID" ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                          <CheckCircle2 className="h-4 w-4" /> Cleared
                        </span>
                      ) : pending ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-lg">
                          <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                          Pending Approval
                        </span>
                      ) : (
                        <Link
                          href={`/fees/pay?type=FINE&id=${f.id}`}
                          className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-rose-700 transition-all"
                        >
                          Pay Fine <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Recent Transactions */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Receipt className="h-5 w-5 text-slate-600" />
              Recent Payment History
            </h2>
            <span className="text-xs font-medium text-slate-500">Last {payments.length} payments</span>
          </div>

          {payments.length === 0 ? (
            <div className="edu-card p-6 text-center text-sm text-slate-400">
              No payment transactions found.
            </div>
          ) : (
            <div className="space-y-2">
              {payments.map((p) => (
                <div key={p.id} className="edu-card flex items-center justify-between p-4 bg-white/50">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{p.label}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded">
                        {p.paymentMethod}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(p.paidAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="text-right ml-4 shrink-0">
                    <p className="font-extrabold text-slate-900">{p.amount.toLocaleString()} ETB</p>
                    <div className="mt-0.5">
                      <StatusChip status={p.status} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
