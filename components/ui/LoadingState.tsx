"use client";

import { LoaderCircle } from "lucide-react";

export function LoadingState({ label = "Loading data", percent, modal = true }: { label?: string; percent?: number; modal?: boolean }) {
  const boundedPercent = percent === undefined ? undefined : Math.min(100, Math.max(0, Math.round(percent)));
  const content = <div className="flex flex-col items-center justify-center gap-4 text-center">
    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10"><LoaderCircle size={30} className="animate-spin text-emerald-300" aria-hidden="true" /></div>
    <div><p className="text-base font-medium text-slate-200">{label}</p>{boundedPercent !== undefined && <p className="mt-1 text-xs tabular-nums text-emerald-300/80">{boundedPercent}% complete</p>}</div>
    {boundedPercent !== undefined && <div className="w-64"><div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-300 transition-[width] duration-200 ease-out" style={{ width: `${boundedPercent}%` }} /></div><div className="mt-2 flex justify-between text-[10px] text-slate-600"><span>Starting</span><span>Complete</span></div></div>}
  </div>;

  if (!modal) {
    return <div className="py-8" role="status" aria-live="polite">{content}</div>;
  }

  return <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={label}>
    <div className="w-full max-w-md rounded-2xl border border-emerald-400/15 bg-[#0b1913] p-8 shadow-2xl shadow-emerald-950/30">
      <div role="status" aria-live="polite">{content}</div>
    </div>
  </div>;
}
