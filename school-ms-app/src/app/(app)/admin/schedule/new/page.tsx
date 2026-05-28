import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { Role } from "@/lib/types";
import { getAdminFormOptions } from "@/lib/admin-data";
import { CreateScheduleForm } from "@/components/edu/admin/create-schedule-form";

export default async function NewSchedulePage() {
  await requireSession([Role.ADMIN]);
  const { classes, teachers } = await getAdminFormOptions();

  return (
    <div className="space-y-5">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back
      </Link>
      <div>
        <h1 className="text-lg font-bold text-slate-900">Add schedule</h1>
        <p className="text-sm text-slate-500">Add a time slot or create a class with schedule</p>
      </div>
      <CreateScheduleForm classes={classes} teachers={teachers} />
    </div>
  );
}
