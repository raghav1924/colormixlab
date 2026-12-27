"use client";

import React from "react";
import { INTERPOLATION_SPACES } from "@/lib/colorMixEngine";
import { soundEngine } from "@/lib/renderjoy/sound-engine";

export function SpaceRampComparator({ ramps, activeSpace, onSelectSpace }) {
  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">
            Color Space Interpolation Comparator
          </h3>
          <p className="text-xs text-[var(--ink-muted)]">
            Compare perceptual OKLCH against sRGB &amp; HSL midpoints
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {INTERPOLATION_SPACES.map((sp) => {
          const swatches = ramps[sp.id] || [];
          const isActive = activeSpace === sp.id;
          return (
            <button
              key={sp.id}
              type="button"
              onClick={() => {
                soundEngine.play("click");
                onSelectSpace(sp.id);
              }}
              className={`w-full rounded-2xl border p-3 text-left transition ${
                isActive
                  ? "border-violet-500 bg-violet-500/8 ring-2 ring-violet-500/15"
                  : "border-[var(--border)] bg-[var(--surface-muted)]/40 hover:bg-[var(--surface-muted)]"
              }`}
            >
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="apple-mono font-semibold">{sp.label}</span>
                <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--ink-muted)] border border-[var(--border)]">
                  {sp.badge}
                </span>
              </div>
              <div className="grid grid-cols-9 overflow-hidden rounded-xl border border-black/10">
                {swatches.map((sw, idx) => (
                  <div
                    key={idx}
                    title={`${sw.pct}% → ${sw.hex}`}
                    className="h-8"
                    style={{ backgroundColor: sw.hex }}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
