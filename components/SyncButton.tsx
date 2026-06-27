"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// Triggers a fresh pull from all connectors, then refreshes the page data.

export function SyncButton({ syncedAt }: { syncedAt?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleSync() {
    setBusy(true);
    try {
      await fetch("/api/sync", { method: "POST" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      {syncedAt && (
        <span className="text-xs text-slate-400">
          Updated {new Date(syncedAt).toLocaleString("en-US")}
        </span>
      )}
      <button
        onClick={handleSync}
        disabled={busy}
        className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-dark disabled:opacity-60"
      >
        {busy ? "Syncing…" : "Sync data"}
      </button>
    </div>
  );
}
