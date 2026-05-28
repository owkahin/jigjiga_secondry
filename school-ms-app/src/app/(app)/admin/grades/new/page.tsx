import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { Role } from "@/lib/types";
import { getAdminFormOptions } from "@/lib/admin-data";
import { CreateGradeForm } from "@/components/edu/admin/create-grade-form";

export default async function NewGradePage() {
  await requireSession([Role.ADMIN]);
  const { students, classes } = await getAdminFormOptions();

  return (
    <div className="space-y-5">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back
      </Link>
      <div>
        <h1 className="text-lg font-bold text-slate-900">Add grade</h1>
        <p className="text-sm text-slate-500">Record a score for a student and class</p>
      </div>
      <CreateGradeForm students={students} classes={classes} />
    </div>
  );
}
