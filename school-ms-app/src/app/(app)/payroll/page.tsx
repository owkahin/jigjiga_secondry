import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Role } from "@/lib/types";
import { StatusChip } from "@/components/edu/status-chip";

export default async function PayrollPage() {
  const session = await requireSession([Role.ADMIN]);

  const salaries = await prisma.teacherSalary.findMany({
    include: {
      teacher: { include: { user: true } },
      payments: true,
    },
  });

  return (
    <div className="space-y-5">
      <div className="edu-gradient-header edu-hero-bleed edu-hero-bleed-top rounded-b-3xl px-5 pb-6 pt-2 text-white">
        <h1 className="text-2xl font-bold">Payroll & Salaries</h1>
        <p className="text-sm text-blue-100 mt-1">Manage teacher compensations</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {salaries.map((salary) => (
          <div key={salary.id} className="edu-glass p-5 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-lg text-slate-900">{salary.teacher.user.name}</h3>
                <p className="text-sm text-slate-500">Base: ${salary.baseSalary.toFixed(2)}</p>
              </div>
              <button className="bg-edu-navy text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-edu-navy-dark transition">
                Pay Salary
              </button>
            </div>
            
            <div className="bg-slate-50 rounded-xl p-3">
               <p className="text-xs font-semibold text-slate-500 mb-2">Recent Payments</p>
               {salary.payments.length > 0 ? (
                 salary.payments.slice(0, 3).map(payment => (
                   <div key={payment.id} className="flex justify-between items-center text-sm mb-1 last:mb-0">
                     <span>{payment.month} {payment.year}</span>
                     <span className="font-bold text-emerald-600">${payment.amountPaid.toFixed(2)}</span>
                   </div>
                 ))
               ) : (
                 <p className="text-xs text-slate-400">No payments recorded yet.</p>
               )}
            </div>
          </div>
        ))}
        {salaries.length === 0 && (
          <div className="col-span-full text-center py-8 text-slate-500 text-sm">
            No teacher salaries configured.
          </div>
        )}
      </div>
    </div>
  );
}
