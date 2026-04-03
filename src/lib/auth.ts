import NextAuth from "next-auth";
import type { Provider } from "next-auth/providers";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { env } from "./env";
import { ensureReportingViews } from "@/services/analytics.service";
import { closeOpenWebSessionsForUser, startWebSession } from "@/services/session-activity.service";

const appEnv = env();

const providers: Provider[] = [
  Google({
    clientId: appEnv.GOOGLE_CLIENT_ID,
    clientSecret: appEnv.GOOGLE_CLIENT_SECRET,
  }),
];

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers,
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const userId = typeof user.id === "string" ? user.id : undefined;

        if (userId) {
          token.id = userId;
        }
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.id === "string" ? token.id : "";
      }
      return session;
    },
  },
  events: {
    async signIn({ user }) {
      if (!user.id || !user.email) return;

      await closeOpenWebSessionsForUser(user.id);
      await startWebSession(user.id);
      await ensureReportingViews();

      // Audit log
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: "LOGIN",
          entityType: "USER",
          entityId: user.id,
          metadata: { email: user.email } as Prisma.InputJsonValue,
        },
      });
    },
  },
});
