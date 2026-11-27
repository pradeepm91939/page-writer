"use client";

import { useActionState } from "react";
import type { SiteSettings } from "@/lib/content/schema";
import { saveSettingsAction, type SettingsState } from "./actions";

export function SettingsForm({ initial, sha }: { initial: SiteSettings; sha: string }) {
  const [state, formAction, pending] = useActionState<SettingsState, FormData>(saveSettingsAction, {
    status: "idle",
  });

  // After a save, use the latest values and sha for the next save.
  const current = state.status === "saved" ? state.settings : initial;
  const currentSha = state.status === "saved" ? state.sha : sha;

  const inputClass = "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm";

  return (
    <form action={formAction} encType="multipart/form-data" className="flex flex-col gap-6">
      <input type="hidden" name="sha" value={currentSha} />
      <input type="hidden" name="logo" value={current.logo} />

      <label className="flex flex-col gap-1 text-sm font-medium">
        Site name
        <input name="name" defaultValue={current.name} required className={inputClass} />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Tagline
        <input name="tagline" defaultValue={current.tagline} className={inputClass} />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Description (used by search engines when a page has none)
        <textarea name="description" defaultValue={current.description} rows={3} className={inputClass} />
      </label>

      <div className="flex flex-col gap-2 text-sm font-medium">
        Logo
        {current.logo ? (
          <div className="flex items-center gap-4 rounded-md border bg-white p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.logo} alt="" className="h-12 w-auto object-contain" />
            <span className="text-xs font-normal text-zinc-500">Current logo</span>
          </div>
        ) : (
          <p className="text-xs font-normal text-zinc-500">No logo yet.</p>
        )}
        <input name="logoFile" type="file" accept="image/png,image/jpeg,image/webp" className="text-sm" />
        <span className="text-xs font-normal text-zinc-500">PNG, JPG or WebP, up to 512 KB. Leave empty to keep the current logo.</span>
      </div>

      {state.status === "error" && (
        <p className="whitespace-pre-line rounded bg-red-50 p-3 text-sm text-red-700">{state.message}</p>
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
          className="rounded-md bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
        >
          {pending ? "Saving..." : "Save settings"}
        </button>
      </div>
    </form>
  );
}
