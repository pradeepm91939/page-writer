"use client";

import { useActionState } from "react";
import { savePageAction, type SaveState } from "./actions";

export function PageEditor({
  name,
  initialJson,
  sha,
}: {
  name: string;
  initialJson: string;
  sha: string;
}) {
  const [state, formAction, pending] = useActionState<SaveState, FormData>(savePageAction, {
    status: "idle",
  });

  // After a save, the sha changes; keep using the newest one for the next save.
  const currentSha = state.status === "saved" ? state.sha : sha;

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="name" value={name} />
      <input type="hidden" name="sha" value={currentSha} />

      <textarea
        name="json"
        defaultValue={initialJson}
        rows={32}
        spellCheck={false}
        className="w-full rounded-md border bg-white p-3 font-mono text-sm"
      />

      {state.status === "error" && (
        <p className="whitespace-pre-line rounded bg-red-50 p-3 text-sm text-red-700">
          {state.message}
        </p>
      )}
      {state.status === "saved" && (
        <p className="rounded bg-green-50 p-3 text-sm text-green-700">
          Saved to GitHub. The public site updates after the next deploy.
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-zinc-900 px-5 py-2.5 font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
        >
          {pending ? "Saving..." : "Save"}
        </button>
      </div>
    </form>
  );
}
