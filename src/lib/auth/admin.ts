import { redirect } from "next/navigation";
import { auth, isAllowedEmail } from "@/auth";

// Authoritative admin check. Call it in every admin page, layout, and server action.
// It re-checks ADMIN_EMAILS on each request, so removing someone there blocks their session.
export async function requireAdmin() {
  const session = await auth();
  const email = session?.user?.email;
  if (!email || !isAllowedEmail(email)) {
    redirect("/admin/login");
  }
  return { email };
}
