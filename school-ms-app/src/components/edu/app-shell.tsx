import { BottomNav } from "@/components/edu/bottom-nav";
import { SideNav } from "@/components/edu/side-nav";
import type { Role } from "@/lib/types";

export function AppShell({
  children,
  role,
  userName,
  title,
}: {
  children: React.ReactNode;
  role: Role;
  userName: string;
  title?: string;
}) {
  return (
    <div className="min-h-screen bg-edu-bg md:flex">
      <SideNav role={role} userName={userName} />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        {title && (
          <header className="sticky top-0 z-40 edu-gradient-header px-5 pb-4 pt-6 text-white shadow-md md:hidden">
            <p className="text-xs font-medium text-blue-100">EduManage</p>
            <h1 className="text-lg font-bold">{title}</h1>
          </header>
        )}

        <main
          className={`edu-main mx-auto w-full flex-1 ${
            title ? "px-4 py-4 pb-24" : "px-4 py-5 pb-24 md:py-6 md:pb-8"
          }`}
        >
          {children}
        </main>
      </div>

      <BottomNav role={role} />
    </div>
  );
}
