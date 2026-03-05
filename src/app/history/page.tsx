"use client";

import { useEffect, useState } from "react";

interface Batch {
  id: number;
  name: string;
  campaignName: string | null;
  adSetName: string | null;
  status: string;
  adsCreated: number;
  adsErrored: number;
  createdAt: string;
}

const statusStyles: Record<string, string> = {
  complete: "bg-emerald-600/15 text-emerald-400 border border-emerald-600/20",
  error: "bg-red-600/15 text-red-400 border border-red-600/20",
  uploading: "bg-amber-600/15 text-amber-400 border border-amber-600/20",
  draft: "bg-zinc-700/30 text-zinc-400 border border-zinc-700",
};

export default function HistoryPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/batch")
      .then((r) => r.json())
      .then((data) => {
        setBatches(data.batches || []);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-zinc-500">Loading...</div>;

  return (
    <div className="max-w-3xl">
      <h2 className="text-xl font-semibold mb-6">Upload History</h2>

      {batches.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-4xl mb-4">📋</div>
          <p className="text-zinc-400 mb-1">No uploads yet</p>
          <p className="text-zinc-600 text-sm">Your upload batches will appear here.</p>
          <a href="/" className="inline-block mt-4 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm text-zinc-300 transition">
            Upload your first batch →
          </a>
        </div>
      ) : (
        <div className="space-y-2">
          {batches.map((b) => (
            <div
              key={b.id}
              className="bg-zinc-900/70 border border-zinc-700/50 rounded-lg p-4 flex items-center justify-between hover:border-zinc-700 transition"
            >
              <div>
                <h3 className="text-sm font-medium text-zinc-200">{b.name}</h3>
                <p className="text-xs text-zinc-500 mt-1">
                  {b.campaignName ? `${b.campaignName} → ${b.adSetName}` : "No campaign selected"}
                </p>
                <p className="text-xs text-zinc-600 mt-0.5">
                  {new Date(b.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {b.adsCreated > 0 && (
                  <span className="text-xs text-emerald-400">
                    {b.adsCreated} ad{b.adsCreated !== 1 ? "s" : ""} created
                  </span>
                )}
                {b.adsErrored > 0 && (
                  <span className="text-xs text-red-400">
                    {b.adsErrored} error{b.adsErrored !== 1 ? "s" : ""}
                  </span>
                )}
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusStyles[b.status] || statusStyles.draft}`}>
                  {b.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
