import Link from "next/link";
import { PenSquare } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { markReadFormAction } from "@/app/actions";
import { Role } from "@/lib/types";

export default async function InboxPage() {
  const session = await requireSession();

  const messages = await prisma.message.findMany({
    where: {
      OR: [{ toUserId: session.userId }, { fromUserId: session.userId }],
    },
    orderBy: { createdAt: "desc" },
    include: { fromUser: true },
  });

  const inbox = messages.filter((m) => m.toUserId === session.userId);

  return (
    <div className="space-y-4">
      <div className="edu-gradient-header edu-hero-bleed edu-hero-bleed-top rounded-b-3xl px-5 pb-5 pt-2">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">Inbox</h1>
            <p className="text-sm text-blue-100">
              {inbox.filter((m) => !m.read).length} unread messages
            </p>
          </div>
          {(session.role === Role.TEACHER || session.role === Role.ADMIN) && (
            <Link
              href="/inbox/compose"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15"
              aria-label="Compose message"
            >
              <PenSquare className="h-5 w-5 text-white" />
            </Link>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {inbox.map((msg) => (
          <form
            key={msg.id}
            action={markReadFormAction}
            className={`edu-card block w-full p-4 text-left ${!msg.read ? "border-l-4 border-l-edu-navy" : ""}`}
          >
            <input type="hidden" name="messageId" value={msg.id} />
            <button type="submit" className="w-full text-left">
              <div className="flex gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-edu-blue-light text-sm font-bold text-edu-navy">
                  {msg.fromUser.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`truncate font-semibold ${!msg.read ? "text-slate-900" : "text-slate-600"}`}>
                      {msg.fromUser.name}
                    </p>
                    <span className="shrink-0 text-[10px] text-slate-400">
                      {msg.createdAt.toLocaleDateString()}
                    </span>
                  </div>
                  <p className="truncate text-sm font-medium text-slate-700">{msg.subject}</p>
                  <p className="line-clamp-2 text-xs text-slate-500">{msg.body}</p>
                </div>
              </div>
            </button>
          </form>
        ))}
        {inbox.length === 0 && (
          <p className="edu-card p-8 text-center text-sm text-slate-500">No messages yet</p>
        )}
      </div>
    </div>
  );
}
