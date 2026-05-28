import Link from "next/link";
import { ChevronLeft, Mail, Phone } from "lucide-react";
import { requireSession } from "@/lib/auth";

const faqs = [
  {
    q: "How do I view my grades?",
    a: "Open the Grades tab in the bottom navigation, or go to More → Assignments for due work.",
  },
  {
    q: "How do I pay school fees?",
    a: "Go to More → Fee management. Tap Pay now on an outstanding balance (demo — no real payment).",
  },
  {
    q: "Who can mark attendance?",
    a: "Teachers and admins can mark attendance from More → Mark attendance.",
  },
  {
    q: "How do I contact a teacher?",
    a: "Check your Inbox for messages from faculty. Teachers can message you from their portal.",
  },
];

export default async function HelpPage() {
  await requireSession();

  return (
    <div className="space-y-5">
      <Link href="/more" className="inline-flex items-center gap-1 text-sm font-medium text-edu-navy">
        <ChevronLeft className="h-4 w-4" /> Back
      </Link>

      <div className="edu-gradient-header edu-hero-bleed rounded-3xl px-5 py-5">
        <h1 className="text-xl font-bold text-white">Help & support</h1>
        <p className="text-sm text-blue-100">EduManage · School MS</p>
      </div>

      <section className="edu-card p-4">
        <h2 className="font-bold text-slate-900">Contact office</h2>
        <div className="mt-3 space-y-3 text-sm">
          <a
            href="mailto:support@school.edu"
            className="flex items-center gap-3 text-edu-navy"
          >
            <Mail className="h-4 w-4" />
            support@school.edu
          </a>
          <a href="tel:+15550100" className="flex items-center gap-3 text-edu-navy">
            <Phone className="h-4 w-4" />
            +1 (555) 010-0100
          </a>
        </div>
      </section>

      <section>
        <h2 className="mb-2 font-bold text-slate-900">FAQ</h2>
        <div className="space-y-2">
          {faqs.map((item) => (
            <details key={item.q} className="edu-card group p-4">
              <summary className="cursor-pointer font-semibold text-slate-900 marker:content-none [&::-webkit-details-marker]:hidden">
                {item.q}
              </summary>
              <p className="mt-2 text-sm text-slate-600">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
