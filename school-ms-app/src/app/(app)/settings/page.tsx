import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { SettingsForm } from "@/components/edu/settings-form";

export default async function SettingsPage() {
  await requireSession();

  return (
    <div className="space-y-5">
      <Link href="/more" className="inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back
      </Link>

      <div>
        <h1 className="text-lg font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500">Manage notifications and preferences</p>
      </div>

      <SettingsForm />
    </div>
  );
}
