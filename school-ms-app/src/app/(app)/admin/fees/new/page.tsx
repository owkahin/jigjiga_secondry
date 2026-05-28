import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Role } from "@/lib/types";
import { ChevronLeft } from "lucide-react";
import { AssignFeeForm } from "@/components/edu/admin/assign-fee-form";

export default async function NewFeePage() {
  await requireSession([Role.ADMIN]);

  const students = await prisma.student.findMany({
    include: {
      user: true,
    },
    orderBy: {
      user: {
        name: "asc",
      },
    },
  });

  return (
    <div className="space-y-5">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back to Admin
      </Link>
      <div>
        <h1 className="text-lg font-bold text-slate-900">Assign Monthly Fee</h1>
        <p className="text-sm text-slate-500">Bill a monthly tuition fee or other service charges to student profiles</p>
      </div>
      <AssignFeeForm students={students} />
    </div>
  );
}
