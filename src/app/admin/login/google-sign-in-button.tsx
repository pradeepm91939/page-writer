"use client";

import { signIn } from "next-auth/react";

// Client-side sign-in: Auth.js fetches its CSRF token and posts to /api/auth/signin/google.
export function GoogleSignInButton() {
  return (
    <button
      type="button"
      onClick={() => signIn("google", { redirectTo: "/admin" })}
      className="w-full rounded-md bg-zinc-900 px-4 py-2.5 font-medium text-white hover:bg-zinc-700"
    >
      Sign in with Google
    </button>
  );
}
