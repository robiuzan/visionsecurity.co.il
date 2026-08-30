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
        <span className="text-xs font-medium text-slate-500">גררו או השתמשו במקשי החיצים</span>
        {/*
         * A native range input, deliberately: it is keyboard-operable for free (arrows,
         * Home/End, PageUp/PageDown) and needs no ARIA slider pattern.
         *
         * `appearance-none` was removed on 2026-08-30. It stripped the native thumb and,
         * with it, the browser's focus ring — leaving the only interactive element on the
         * site with no visible focus (WCAG 2.4.7). `accent-secondary` colours the native
         * control instead, and the focus-visible ring below matches every other control here.
         *
         * `dir="ltr"` keeps arrow-key direction matching the visual track inside an RTL page.
         */}
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          dir="ltr"
          onChange={(event) => setValue(Number(event.target.value))}
          className="flex-1 cursor-pointer accent-secondary focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:outline-none"
          aria-label={`השוואה בין ${beforeLabel} ל${afterLabel}`}
          aria-valuetext={`${value}% ${beforeLabel}, ${100 - value}% ${afterLabel}`}
        />
      </label>
    </div>
  );
}
