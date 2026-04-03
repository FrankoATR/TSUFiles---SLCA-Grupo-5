import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export async function createAuditLog(
  userId: string | null,
  action: string,
  entityType: string,
  entityId: string,
  metadata: Record<string, unknown> = {}
): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entityType,
        entityId,
        metadata: metadata as Prisma.InputJsonValue,
      },
    });
  } catch (err) {
    console.error("Failed to create audit log:", err);
  }
}

export async function getRecentActivity(limit: number = 20) {
  return prisma.auditLog.findMany({
    take: limit,
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: { name: true, email: true },
      },
    },
  });
}

export async function getUserActivity(userId: string, limit: number = 20) {
  return prisma.auditLog.findMany({
    where: { userId },
    take: limit,
    orderBy: { createdAt: "desc" },
  });
}
