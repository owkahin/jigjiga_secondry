import Link from "next/link";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getStudentForSession } from "@/lib/student";
import { Role } from "@/lib/types";
import { ChevronLeft } from "lucide-react";
import { PaymentForm } from "@/components/edu/payment-form";

type PageProps = {
  searchParams: Promise<{ type?: string; id?: string }>;
};

export default async function PayPage({ searchParams }: PageProps) {
  const session = await requireSession([Role.STUDENT]);
  const student = await getStudentForSession(session);
  if (!student) redirect("/fees");

  const { type, id } = await searchParams;

  if (!type || !id) {
    redirect("/fees");
  }

  let title = "";
  let amount = 0;

  if (type === "FEE") {
    const feeItem = await prisma.feeItem.findUnique({
      where: { id },
    });
    if (!feeItem || feeItem.studentId !== student.id || feeItem.status === "PAID") {
      redirect("/fees");
    }
    title = feeItem.label;
    amount = feeItem.amount;
  } else if (type === "FINE") {
    const fine = await prisma.fine.findUnique({
      where: { id },
    });
    if (!fine || fine.studentId !== student.id || fine.status === "PAID") {
      redirect("/fees");
    }
    title = fine.reason;
    amount = fine.amount;
  } else {
    redirect("/fees");
  }

  return (
    <div className="space-y-5">
      <Link href="/fees" className="inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back to Fees
      </Link>

      <div>
        <h1 className="text-xl font-bold text-slate-900">Submit Payment</h1>
        <p className="text-sm text-slate-500">Provide payment proof for your outstanding balance</p>
      </div>

      <PaymentForm
        studentId={student.id}
        targetType={type as "FEE" | "FINE"}
        targetId={id}
        title={title}
        amount={amount}
      />
    </div>
  );
}
