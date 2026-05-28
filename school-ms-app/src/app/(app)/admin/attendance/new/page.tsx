import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { Role } from "@/lib/types";
import { getAdminFormOptions } from "@/lib/admin-data";
import { CreateAttendanceForm } from "@/components/edu/admin/create-attendance-form";

export default async function NewAttendancePage() {
  await requireSession([Role.ADMIN]);
  const { students, classes } = await getAdminFormOptions();

  return (
    <div className="space-y-5">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back
      </Link>
      <div>
        <h1 className="text-lg font-bold text-slate-900">Add attendance</h1>
        <p className="text-sm text-slate-500">Log attendance for one student</p>
      </div>
      <CreateAttendanceForm students={students} classes={classes} />
    </div>
  );
}
