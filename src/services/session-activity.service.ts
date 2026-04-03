import { prisma } from "@/lib/prisma";

function secondsBetween(startedAt: Date, endedAt: Date): number {
  return Math.max(0, Math.floor((endedAt.getTime() - startedAt.getTime()) / 1000));
}

export async function startWebSession(
  userId: string,
  context?: { userAgent?: string | null; ipAddress?: string | null }
) {
  return prisma.webSession.create({
    data: {
      userId,
      userAgent: context?.userAgent || null,
      ipAddress: context?.ipAddress || null,
    },
  });
}

export async function touchActiveWebSession(userId: string) {
  const activeSession = await prisma.webSession.findFirst({
    where: { userId, endedAt: null },
    orderBy: { startedAt: "desc" },
  });

  if (!activeSession) {
    return null;
  }

  return prisma.webSession.update({
    where: { id: activeSession.id },
    data: { lastSeenAt: new Date() },
  });
}

export async function closeOpenWebSessionsForUser(userId: string) {
  const now = new Date();
  const openSessions = await prisma.webSession.findMany({
    where: { userId, endedAt: null },
  });

  await Promise.all(
    openSessions.map((session) => {
      const effectiveEnd = session.lastSeenAt || now;
      return prisma.webSession.update({
        where: { id: session.id },
        data: {
          endedAt: now,
          lastSeenAt: effectiveEnd,
          durationSeconds: secondsBetween(session.startedAt, effectiveEnd),
        },
      });
    })
  );
}

export async function closeLatestWebSession(userId: string) {
  const session = await prisma.webSession.findFirst({
    where: { userId, endedAt: null },
    orderBy: { startedAt: "desc" },
  });

  if (!session) {
    return null;
  }

  const now = new Date();
  const effectiveEnd = session.lastSeenAt || now;

  return prisma.webSession.update({
    where: { id: session.id },
    data: {
      endedAt: now,
      lastSeenAt: effectiveEnd,
      durationSeconds: secondsBetween(session.startedAt, effectiveEnd),
    },
  });
}
