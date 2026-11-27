import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

// Comma-separated list in ADMIN_EMAILS. Only these accounts may sign in.
const allowedEmails = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

// Optional: restrict sign-in to one Google Workspace domain, e.g. yourcompany.com
const workspaceDomain = process.env.GOOGLE_WORKSPACE_DOMAIN?.trim().toLowerCase();

export function isAllowedEmail(email: string | null | undefined) {
  return Boolean(email && allowedEmails.includes(email.toLowerCase()));
}

type GoogleProfile = {
  email?: string;
  email_verified?: boolean;
  hd?: string;
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 }, // 8 hours
  providers: [
    Google({
      authorization: {
        params: {
          prompt: "select_account",
          ...(workspaceDomain ? { hd: workspaceDomain } : {}),
        },
      },
    }),
  ],
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },
  callbacks: {
    async signIn({ profile }) {
      const p = profile as GoogleProfile | undefined;
      if (!p?.email || !p.email_verified) return false;
      if (workspaceDomain && p.hd !== workspaceDomain) return false;
      return isAllowedEmail(p.email);
    },
  },
});
