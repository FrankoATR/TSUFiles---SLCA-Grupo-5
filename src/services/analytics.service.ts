import { prisma } from "@/lib/prisma";
import type { UserDashboardMetrics } from "@/types";

type RecentAuditLog = {
  id: string;
  userId: string | null;
  action: string;
  entityType: string;
  entityId: string;
  metadata: unknown;
  createdAt: Date;
};

function startOfDay(date: Date): Date {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

function endOfDay(date: Date): Date {
  const value = new Date(date);
  value.setHours(23, 59, 59, 999);
  return value;
}

function addDays(date: Date, amount: number): Date {
  const value = new Date(date);
  value.setDate(value.getDate() + amount);
  return value;
}

function formatDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export async function ensureReportingViews() {
  await prisma.$executeRawUnsafe(`
    CREATE OR REPLACE VIEW "report_top_user_storage" AS
    SELECT
      u.id AS user_id,
      u.name AS user_name,
      u.email AS user_email,
      ROUND((COALESCE(SUM(f.size), 0)::numeric / 1048576), 2) AS total_storage_mb,
      COUNT(f.id)::bigint AS active_file_count
    FROM "User" u
    LEFT JOIN "File" f
      ON f."userId" = u.id
      AND f."deletedAt" IS NULL
    GROUP BY u.id, u.name, u.email
  `);

  await prisma.$executeRawUnsafe(`
    CREATE OR REPLACE VIEW "report_top_file_extensions" AS
    SELECT
      COALESCE(NULLIF(extension, ''), 'sin_extension') AS extension,
      COUNT(*)::bigint AS total_uploads,
      ROUND((COALESCE(SUM(size), 0)::numeric / 1048576), 2) AS total_uploaded_mb
    FROM "File"
    GROUP BY COALESCE(NULLIF(extension, ''), 'sin_extension')
  `);

  await prisma.$executeRawUnsafe(`
    CREATE OR REPLACE VIEW "report_uploads_per_day" AS
    SELECT
      DATE("createdAt") AS report_date,
      COUNT(*)::bigint AS uploads_count,
      ROUND((COALESCE(SUM(size), 0)::numeric / 1048576), 2) AS total_uploaded_mb
    FROM "File"
    GROUP BY DATE("createdAt")
    ORDER BY DATE("createdAt") DESC
  `);

  await prisma.$executeRawUnsafe(`
    CREATE OR REPLACE VIEW "report_daily_user_usage" AS
    SELECT
      DATE(COALESCE(ws."endedAt", ws."lastSeenAt", ws."startedAt")) AS usage_date,
      ws."userId" AS user_id,
      u.name AS user_name,
      u.email AS user_email,
      COUNT(*)::bigint AS session_count,
      ROUND((COALESCE(SUM(
        COALESCE(
          ws."durationSeconds",
          GREATEST(EXTRACT(EPOCH FROM (COALESCE(ws."endedAt", ws."lastSeenAt") - ws."startedAt")), 0)::int
        )
      ), 0)::numeric / 60), 2) AS total_duration_minutes,
      ROUND((COALESCE(AVG(
        COALESCE(
          ws."durationSeconds",
          GREATEST(EXTRACT(EPOCH FROM (COALESCE(ws."endedAt", ws."lastSeenAt") - ws."startedAt")), 0)::int
        )
      ), 0)::numeric / 60), 2) AS average_session_duration_minutes
    FROM "WebSession" ws
    INNER JOIN "User" u ON u.id = ws."userId"
    GROUP BY DATE(COALESCE(ws."endedAt", ws."lastSeenAt", ws."startedAt")), ws."userId", u.name, u.email
    ORDER BY usage_date DESC, total_duration_minutes DESC
  `);
}

export async function getUserDashboardMetrics(userId: string): Promise<UserDashboardMetrics> {
  const today = startOfDay(new Date());
  const sevenDaysAgo = addDays(today, -6);

  const [storageResult, totalFiles, uploadsLast7Days, recentActivityRaw, usageRaw, storageByDay] =
    await Promise.all([
      prisma.file.aggregate({
        where: { userId, deletedAt: null },
        _sum: { size: true },
      }),
      prisma.file.count({ where: { userId, deletedAt: null } }),
      prisma.file.count({
        where: {
          userId,
          createdAt: { gte: sevenDaysAgo },
        },
      }),
      prisma.auditLog.findMany({
        where: { userId },
        take: 10,
        orderBy: { createdAt: "desc" },
      }),
      prisma.webSession.aggregate({
        where: {
          userId,
          startedAt: { gte: sevenDaysAgo },
        },
        _sum: { durationSeconds: true },
      }),
      Promise.all(
        Array.from({ length: 7 }).map((_, index) => {
          const targetDate = addDays(sevenDaysAgo, index);
          const dayEnd = endOfDay(targetDate);
          return prisma.file.aggregate({
            where: {
              userId,
              createdAt: { lte: dayEnd },
              OR: [{ deletedAt: null }, { deletedAt: { gt: dayEnd } }],
            },
            _sum: { size: true },
          }).then((result: { _sum: { size: bigint | null } }) => ({
            date: formatDateKey(targetDate),
            storageBytes: (result._sum.size || BigInt(0)).toString(),
          }));
        })
      ),
    ]);

  return {
    totalStorageBytes: (storageResult._sum.size || BigInt(0)).toString(),
    totalFiles,
    uploadsLast7Days,
    usageSecondsLast7Days: usageRaw._sum.durationSeconds || 0,
    recentActivity: (recentActivityRaw as RecentAuditLog[]).map((log) => ({
      id: log.id,
      userId: log.userId,
      userName: null,
      userEmail: null,
      action: log.action,
      entityType: log.entityType,
      entityId: log.entityId,
      metadata: log.metadata as Record<string, unknown>,
      createdAt: log.createdAt.toISOString(),
    })),
    storageByDay,
  };
}
