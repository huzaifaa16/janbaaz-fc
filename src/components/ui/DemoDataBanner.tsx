"use client";

import { useState } from "react";
import { Sparkles, Loader2, Check } from "lucide-react";
import { seedDemoData } from "@/lib/demo-data";
import { useRouter } from "next/navigation";

export function DemoDataBanner() {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const router = useRouter();

  const handleSeed = async () => {
    try {
      setLoading(true);
      await seedDemoData();
      setDone(true);
      router.refresh();
      setTimeout(() => setDone(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-surface to-navy-850 border border-pitch/30 p-4 sm:p-5 mb-8 shadow-lg">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pitch/20 text-pitch border border-pitch/30">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">Explore with Demo Data</span>
              <span className="rounded bg-pitch/20 px-2 py-0.5 text-[10px] font-bold text-pitch">
                Instant Preview
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Load realistic demo clubs (Falcons FC, United FC), registered squads, and completed matches with hat-tricks.
            </p>
          </div>
        </div>

        <button
          onClick={handleSeed}
          disabled={loading || done}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-pitch px-4 py-2 text-xs font-semibold text-white shadow-md shadow-pitch/25 hover:bg-pitch-hover disabled:opacity-60 transition-all"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Generating Demo...</span>
            </>
          ) : done ? (
            <>
              <Check className="h-4 w-4" />
              <span>Demo Loaded!</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>Load Demo League</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
