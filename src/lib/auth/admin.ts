import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth, isAllowedEmail } from "@/auth";

// Authoritative admin check. Call it in every admin page, layout, and server action.
// It re-checks ADMIN_EMAILS on each request, so removing someone there blocks their session.
export async function requireAdmin() {
  // Admin pages depend on the signed-in user, so they must render per request, never prerender.
  await connection();

  const session = await auth();
  const email = session?.user?.email;
  if (!email || !isAllowedEmail(email)) {
    redirect("/admin/login");
  }
  return { email };
}
