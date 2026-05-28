import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Role } from "@/lib/types";
import { ComposeMessageForm } from "@/components/edu/compose-message-form";

export default async function ComposePage() {
  await requireSession([Role.ADMIN, Role.TEACHER]);

  const students = await prisma.student.findMany({
    include: { user: true },
    orderBy: { user: { name: "asc" } },
  });

  const recipients = students.map((s) => ({
    userId: s.userId,
    name: s.user.name,
    studentId: s.studentId,
  }));

  return (
    <div className="space-y-5">
      <Link href="/more" className="inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back
      </Link>

      <div>
        <h1 className="text-lg font-bold text-slate-900">Compose message</h1>
        <p className="text-sm text-slate-500">Send a message to a student</p>
      </div>

      <ComposeMessageForm recipients={recipients} />
    </div>
  );
}
