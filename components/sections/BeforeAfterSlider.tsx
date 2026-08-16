"use client";

import { useState } from "react";
import { MoveHorizontal } from "lucide-react";

/**
 * Lightweight before/after comparison. Uses designed gradient panels as stand-ins
 * until real project photos are supplied (TODO: client assets → swap panels for <Image>).
 */
export function BeforeAfterSlider({
  beforeLabel,
  afterLabel,
}: {
  beforeLabel: string;
  afterLabel: string;
}) {
  const [value, setValue] = useState(50);

  return (
    <div className="overflow-hidden rounded-card ring-1 ring-slate-200">
      <div className="relative aspect-[4/3] w-full select-none">
        {/* After (base layer) */}
        <div className="absolute inset-0 flex items-end bg-gradient-to-br from-secondary to-primary p-4">
          <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-primary">
            {afterLabel}
          </span>
        </div>

        {/* Before (clipped overlay) */}
        <div
          className="absolute inset-y-0 start-0 flex items-end overflow-hidden bg-gradient-to-br from-slate-400 to-slate-600 p-4"
          style={{ width: `${value}%` }}
        >
          <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-bold whitespace-nowrap text-slate-700">
            {beforeLabel}
          </span>
        </div>

        {/* Handle indicator */}
        <div
          className="pointer-events-none absolute inset-y-0 flex items-center"
          style={{ insetInlineStart: `${value}%`, transform: "translateX(-50%)" }}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-primary shadow-lg">
            <MoveHorizontal className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
      </div>

      <label className="flex items-center gap-3 bg-white p-3">
        <span className="text-xs font-medium text-slate-500">גררו להשוואה</span>
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          dir="ltr"
          onChange={(event) => setValue(Number(event.target.value))}
          className="h-2 flex-1 cursor-pointer appearance-none rounded-full bg-slate-200 accent-secondary"
          aria-label={`השוואה בין ${beforeLabel} ל${afterLabel}`}
        />
      </label>
    </div>
  );
}
