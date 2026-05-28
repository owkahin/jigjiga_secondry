import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Role } from "@/lib/types";
import { ChevronLeft, Receipt, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { PaymentReviewList } from "@/components/edu/admin/payment-review-list";

export default async function AdminPaymentsPage() {
  await requireSession([Role.ADMIN]);

  const payments = await prisma.payment.findMany({
    include: {
      student: {
        include: {
          user: true,
        },
      },
    },
    orderBy: {
      paidAt: "desc",
    },
  });

  const pendingCount = payments.filter((p) => p.status === "PENDING").length;
  const approvedTotal = payments
    .filter((p) => p.status === "APPROVED")
    .reduce((sum, p) => sum + p.amount, 0);

  const rejectedCount = payments.filter((p) => p.status === "REJECTED").length;

  return (
    <div className="space-y-6 pb-12">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back to Admin
      </Link>

      <div>
        <h1 className="text-xl font-bold text-slate-900">Verification Dashboard</h1>
        <p className="text-sm text-slate-500">Verify student bank drafts and wallet transaction logs</p>
      </div>

      {/* Stats row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Pending Approvals"
          value={pendingCount}
          accent="amber"
          icon={Clock}
        />
        <StatCard
          label="Total Approved Revenue"
          value={`${approvedTotal.toLocaleString()} ETB`}
          accent="emerald"
          icon={CheckCircle}
        />
        <StatCard
          label="Rejected Drafts"
          value={rejectedCount}
          accent="rose"
          icon={AlertTriangle}
        />
      </div>

      {/* Interactive payment reviewer panel */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Receipt className="h-5 w-5 text-edu-navy" />
            Receipt Inbox
          </h2>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-edu-navy/10 text-edu-navy">
            {payments.length} total entries
          </span>
        </div>

        <PaymentReviewList payments={payments} />
      </div>
    </div>
  );
}
