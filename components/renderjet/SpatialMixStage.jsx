"use client";

import React, { useRef, useState } from "react";
import { Sparkles, Sun, Moon } from "lucide-react";
import { interpolateColor } from "@/lib/colorMixEngine";

export function SpatialMixStage({ config }) {
  const stageRef = useRef(null);
  const [pointer, setPointer] = useState({ x: 50, y: 40 });

  const mixedHex = interpolateColor(
    config.colorA,
    config.colorB,
    1 - config.mixPct / 100,
    config.space
  );

  const hoverHex = interpolateColor(
    mixedHex,
    config.hoverDeltaL >= 0 ? "#ffffff" : "#09090b",
    Math.min(0.45, Math.abs(config.hoverDeltaL) * 3),
    "oklch"
  );

  const handleMouseMove = (e) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPointer({
      x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
      y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
    });
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(480px circle at ${pointer.x}% ${pointer.y}%, ${mixedHex}1F, transparent 65%)`,
        }}
      />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700 dark:text-violet-300">
              <Sparkles className="h-3 w-3" />
              RenderJet Dual light-dark() Stage
            </span>
            <span className="apple-mono text-[11px] text-[var(--ink-muted)]">
              color-mix(in {config.space}, {config.colorA} {config.mixPct}%, {config.colorB})
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            {config.name}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="h-6 w-6 rounded-full border border-black/10 shadow-inner"
            style={{ backgroundColor: mixedHex }}
          />
          <span className="apple-mono text-xs font-semibold">{mixedHex}</span>
        </div>
      </div>

      {/* Side-by-side light-dark() preview cards */}
      <div className="relative z-10 mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Light Surface */}
        <div className="rounded-2xl border border-slate-200 bg-[#FAF9FC] p-5 text-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Sun className="h-3.5 w-3.5 text-amber-500" />
              color-scheme: light
            </span>
            <span className="apple-mono text-[10px]">light-dark()</span>
          </div>
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="text-sm font-semibold">Primary Action Token</div>
            <p className="mt-1 text-xs text-slate-500">
              Derived via <code className="apple-mono">oklch(from var(--brand-mix) ...)</code>
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm"
                style={{ backgroundColor: mixedHex }}
              >
                Base ({mixedHex})
              </span>
              <span
                className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-white"
                style={{ backgroundColor: hoverHex }}
              >
                :hover ({hoverHex})
              </span>
            </div>
          </div>
        </div>

        {/* Dark Surface */}
        <div className="rounded-2xl border border-slate-800 bg-[#0D0B14] p-5 text-slate-100">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Moon className="h-3.5 w-3.5 text-violet-400" />
              color-scheme: dark
            </span>
            <span className="apple-mono text-[10px]">light-dark()</span>
          </div>
          <div className="mt-4 rounded-xl border border-white/10 bg-[#161322] p-4 shadow-lg">
            <div className="text-sm font-semibold">Primary Action Token</div>
            <p className="mt-1 text-xs text-slate-400">
              Translucent tint <code className="apple-mono">l c h / 0.14</code>
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-white"
                style={{ backgroundColor: mixedHex }}
              >
                Base ({mixedHex})
              </span>
              <span
                className="rounded-full border px-3.5 py-1.5 text-xs font-semibold"
                style={{
                  backgroundColor: `${mixedHex}24`,
                  borderColor: `${mixedHex}66`,
                  color: "#f5f3ff",
                }}
              >
                Tint Badge
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
