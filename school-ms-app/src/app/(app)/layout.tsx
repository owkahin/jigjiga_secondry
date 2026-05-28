import { requireSession } from "@/lib/auth";
import { AppShell } from "@/components/edu/app-shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  return (
    <AppShell role={session.role} userName={session.name}>
      {children}
    </AppShell>
  );
}
