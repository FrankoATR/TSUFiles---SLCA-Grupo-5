import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { closeLatestWebSession } from "@/services/session-activity.service";
import { createAuditLog } from "@/services/audit.service";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const closedSession = await closeLatestWebSession(session.user.id);

  await createAuditLog(session.user.id, "LOGOUT", "USER", session.user.id, {
    webSessionId: closedSession?.id || null,
    durationSeconds: closedSession?.durationSeconds || 0,
  });

  return NextResponse.json({ success: true });
}
