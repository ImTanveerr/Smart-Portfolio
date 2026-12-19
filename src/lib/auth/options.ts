import { compare } from "bcryptjs";
import CredentialsProvider from "next-auth/providers/credentials";
import type { NextAuthOptions } from "next-auth";
import { LOGIN_BLOCKED } from "@/lib/auth/login-error";
import { prisma } from "@/lib/prisma";
import { clearRateLimit, hashClientIp, takeRateLimit } from "@/lib/auth/rate-limit";

// Counted per address rather than per account, so a stranger guessing
// passwords can't lock the real admin out.
const MAX_FAILED_LOGINS = 5;
const FAILED_LOGIN_WINDOW_MS = 15 * 60 * 1000;

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/admin/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        if (!credentials?.email || !credentials?.password) return null;

        // Every attempt counts until it succeeds, which then clears the count.
        const limitKey = `login:${hashClientIp(request.headers?.["x-forwarded-for"])}`;
        if (!(await takeRateLimit(limitKey, MAX_FAILED_LOGINS, FAILED_LOGIN_WINDOW_MS))) {
          throw new Error(LOGIN_BLOCKED);
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });
        if (!user) return null;

        const isValid = await compare(credentials.password, user.password);
        if (!isValid) return null;

        await clearRateLimit(limitKey);
        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
  // NextAuth's JWT and session objects don't carry the user id by default -
  // `user` is only available here on initial sign-in, so it's copied onto
  // the token once, then the token (persisted in the cookie) is copied onto
  // the session on every request. See src/types/next-auth.d.ts for the
  // matching type augmentation.
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user) session.user.id = token.id;
      return session;
    },
  },
};
