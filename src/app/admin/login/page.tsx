import { Suspense } from "react";
import { signIn } from "@/auth";

// Reads the ?error= query. Kept in its own component inside <Suspense> so the
// rest of the login page can be prerendered.
async function LoginError({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  if (!error) return null;

  return (
    <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">
      Sign in failed. Your account may not be allowed to access the admin.
    </p>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  async function loginWithGoogle() {
    "use server";
    await signIn("google", { redirectTo: "/admin" });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 p-4">
      <div className="w-full max-w-sm rounded-lg bg-white p-8 shadow">
        <h1 className="mb-2 text-2xl font-semibold">Admin sign in</h1>
        <p className="mb-6 text-sm text-zinc-600">Use your company Google account.</p>

        <Suspense fallback={null}>
          <LoginError searchParams={searchParams} />
        </Suspense>

        <form action={loginWithGoogle}>
          <button
            type="submit"
            className="w-full rounded-md bg-zinc-900 px-4 py-2.5 font-medium text-white hover:bg-zinc-700"
          >
            Sign in with Google
          </button>
        </form>
      </div>
    </main>
  );
}
