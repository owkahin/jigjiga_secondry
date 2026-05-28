import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";

export function MoreLink({
  href,
  label,
  subtitle,
  icon: Icon,
  badge,
}: {
  href: string;
  label: string;
  subtitle?: string;
  icon: LucideIcon;
  badge?: number;
}) {
  return (
    <Link href={href} className="flex items-center gap-4 px-4 py-4 hover:bg-slate-50">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-edu-blue-light">
        <Icon className="h-5 w-5 text-edu-navy" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-medium text-slate-900">{label}</p>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
      {badge != null && badge > 0 && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
      <ChevronRight className="h-5 w-5 shrink-0 text-slate-300" />
    </Link>
  );
}
