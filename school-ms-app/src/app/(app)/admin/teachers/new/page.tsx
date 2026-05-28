import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { Role } from "@/lib/types";
import { CreateTeacherForm } from "@/components/edu/admin/create-teacher-form";

export default async function NewTeacherPage() {
  await requireSession([Role.ADMIN]);

  return (
    <div className="space-y-5">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back
      </Link>
      <div>
        <h1 className="text-lg font-bold text-slate-900">Add teacher</h1>
        <p className="text-sm text-slate-500">Creates a faculty login and profile</p>
      </div>
      <CreateTeacherForm />
    </div>
  );
}
