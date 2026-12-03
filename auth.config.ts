import type { NextAuthConfig } from "next-auth";
import type { Role } from "@prisma/client";

export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = (user as { role: Role }).role;
      }
      return token;
    },
    session({ session, token }) {
      const user = session.user as typeof session.user & { id: string; role: Role };
      user.id = token.id as string;
      user.role = token.role as Role;
      return session;
    },
  },
} satisfies NextAuthConfig;