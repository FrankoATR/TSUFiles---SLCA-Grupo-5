import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { ensureReportingViews, getUserDashboardMetrics } from "@/services/analytics.service";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    await ensureReportingViews();
    const metrics = await getUserDashboardMetrics(session.user.id);
    return NextResponse.json(metrics);
  } catch (error) {
    console.error("Error fetching dashboard metrics", error);
    return NextResponse.json(
      { error: "No se pudieron cargar las métricas del dashboard" },
      { status: 500 }
    );
  }
}
