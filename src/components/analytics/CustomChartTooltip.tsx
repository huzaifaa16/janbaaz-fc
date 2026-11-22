"use client";

import React from "react";

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
  title?: string;
  subtitleKey?: string;
  valueFormatter?: (val: any) => string;
}

export function CustomChartTooltip({
  active,
  payload,
  label,
  title,
  valueFormatter,
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const firstData = payload[0]?.payload;

  return (
    <div className="rounded-2xl border border-white/[0.15] bg-navy-950/95 p-3.5 shadow-2xl backdrop-blur-xl min-w-[180px] max-w-[280px] text-xs pointer-events-none z-50">
      {/* Tooltip Header */}
      <div className="border-b border-white/[0.08] pb-2 mb-2">
        <div className="font-bold text-white text-[13px] line-clamp-1">
          {firstData?.fixture || firstData?.formattedDate || label || title}
        </div>
        {(firstData?.date || firstData?.formattedDate) && (
          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
            {firstData?.formattedDate || firstData?.date}
            {firstData?.location ? ` · ${firstData.location}` : ""}
          </div>
        )}
      </div>

      {/* Payload Items */}
      <div className="space-y-1.5">
        {payload.map((entry, index) => {
          const color = entry.color || entry.stroke || entry.fill || "#00F59B";
          const formattedVal = valueFormatter
            ? valueFormatter(entry.value)
            : `${entry.value}`;

          return (
            <div
              key={index}
              className="flex items-center justify-between gap-3 text-[11px]"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span className="text-slate-300 truncate">{entry.name}</span>
              </div>
              <span className="font-bold text-white font-mono shrink-0">
                {formattedVal}
              </span>
            </div>
          );
        })}
      </div>

      {/* Extra context if available */}
      {firstData?.scoreDisplay && (
        <div className="mt-2 pt-2 border-t border-white/[0.06] flex items-center justify-between text-[10px]">
          <span className="text-slate-400">Match Score:</span>
          <span className="font-bold text-pitch font-mono">
            {firstData.scoreDisplay}
          </span>
        </div>
      )}
      {firstData?.result && (
        <div className="mt-1 flex items-center justify-between text-[10px]">
          <span className="text-slate-400">Result:</span>
          <span
            className={`font-black font-mono px-1.5 py-0.5 rounded ${
              firstData.result === "W"
                ? "bg-pitch/20 text-pitch"
                : firstData.result === "D"
                ? "bg-amber-400/20 text-amber-300"
                : "bg-rose-500/20 text-rose-300"
            }`}
          >
            {firstData.result === "W"
              ? "WIN"
              : firstData.result === "D"
              ? "DRAW"
              : "LOSS"}
          </span>
        </div>
      )}
    </div>
  );
}
