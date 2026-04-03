import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { touchActiveWebSession } from "@/services/session-activity.service";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  await touchActiveWebSession(session.user.id);
  return NextResponse.json({ success: true });
}
