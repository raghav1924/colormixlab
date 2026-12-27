"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Sun, Moon, Volume2, VolumeX, Plus, Trash2 } from "lucide-react";
import {
  buildMixComparisonRamps,
  generateColorMixCode,
  INTERPOLATION_SPACES,
} from "@/lib/colorMixEngine";
import { BUILTIN_MIXES } from "@/lib/presets";
import { soundEngine } from "@/lib/renderjoy/sound-engine";
import { ColorMixLogo } from "@/components/ColorMixLogo";
import { SpatialMixStage } from "@/components/renderjet/SpatialMixStage";
import { SpaceRampComparator } from "@/components/SpaceRampComparator";
import { MixCodeExport } from "@/components/MixCodeExport";

const API_BASE = "http://127.0.0.1:8112";

export default function ColorMixLabPage() {
  const [dark, setDark] = useState(false);
  const [audioOn, setAudioOn] = useState(true);
  const [presets, setPresets] = useState(BUILTIN_MIXES);
  const [config, setConfig] = useState(BUILTIN_MIXES[0]);
  const [apiStatus, setApiStatus] = useState("local");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    soundEngine.enabled = audioOn;
  }, [audioOn]);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/mixes`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setPresets(data);
          setApiStatus("online");
        }
      })
      .catch(() => {
        if (active) setApiStatus("local");
      });
    return () => {
      active = false;
    };
  }, []);

  const ramps = useMemo(
    () => buildMixComparisonRamps(config.colorA, config.colorB, 9),
    [config.colorA, config.colorB]
  );

  const codeBundle = useMemo(() => generateColorMixCode(config), [config]);

  const saveMix = async () => {
    soundEngine.play("copy");
    const custom = {
      ...config,
      id: `custom-${Date.now()}`,
      name: `${config.name} Mix`,
    };
    setPresets((prev) => [custom, ...prev]);
    try {
      const res = await fetch(`${API_BASE}/api/mixes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(custom),
      });
      if (res.ok) setApiStatus("online");
    } catch {
      // local fallback
    }
  };

  const deleteMix = async (id) => {
    soundEngine.play("toggle");
    setPresets((prev) => prev.filter((p) => p.id !== id));
    try {
      await fetch(`${API_BASE}/api/mixes/${id}`, { method: "DELETE" });
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Prism Studio Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <ColorMixLogo size={36} />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-tight">
                  ColorMixLab
                </span>
                <span className="apple-mono rounded-full bg-violet-500/12 px-2 py-0.5 text-[10px] font-semibold text-violet-700 dark:text-violet-300">
                  JS · color-mix()
                </span>
              </div>
              <p className="text-[11px] text-[var(--ink-muted)]">
                color-mix(in oklch) · Relative Color Syntax · light-dark()
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] p-1">
            {INTERPOLATION_SPACES.map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  soundEngine.play("click");
                  setConfig((c) => ({ ...c, space: sp.id }));
                }}
                className={`apple-mono rounded-full px-3.5 py-1 text-xs font-medium transition ${
                  config.space === sp.id
                    ? "bg-[#181326] text-white dark:bg-violet-500"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {sp.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1 text-[11px] font-medium">
              <span
                className={`h-2 w-2 rounded-full ${
                  apiStatus === "online" ? "bg-emerald-500" : "bg-amber-400"
                }`}
              />
              FastAPI {apiStatus}
            </span>

            <button
              type="button"
              onClick={() => setAudioOn((v) => !v)}
              aria-label="Toggle audio"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] transition hover:bg-[var(--surface-muted)]"
            >
              {audioOn ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.play("toggle");
                setDark((v) => !v);
              }}
              aria-label="Toggle theme"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] transition hover:bg-[var(--surface-muted)]"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6">
        <SpatialMixStage config={config} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 5 Cols: Mixer Controls + Presets */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold tracking-tight">
                    Mix &amp; Relative Channels
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Blend stops and derive hover lightness in OKLCH
                  </p>
                </div>
                <button
                  type="button"
                  onClick={saveMix}
                  className="inline-flex items-center gap-1 rounded-full bg-[#181326] px-3.5 py-1.5 text-xs font-medium text-white transition hover:opacity-90 dark:bg-violet-500"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Save Mix
                </button>
              </div>

              <div className="mt-4 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/50 px-3 py-2">
                    <span className="font-medium">Color A</span>
                    <input
                      type="color"
                      value={config.colorA}
                      onChange={(e) =>
                        setConfig((c) => ({ ...c, colorA: e.target.value }))
                      }
                      className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent"
                    />
                  </label>
                  <label className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/50 px-3 py-2">
                    <span className="font-medium">Color B</span>
                    <input
                      type="color"
                      value={config.colorB}
                      onChange={(e) =>
                        setConfig((c) => ({ ...c, colorB: e.target.value }))
                      }
                      className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent"
                    />
                  </label>
                </div>

                <div>
                  <div className="flex justify-between font-medium">
                    <span>Mix Ratio (Color A %)</span>
                    <span className="apple-mono">{config.mixPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={config.mixPct}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, mixPct: Number(e.target.value) }))
                    }
                    className="mt-1.5 w-full accent-[#7C3AED]"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-medium">
                    <span>Relative Hover ΔL (OKLCH)</span>
                    <span className="apple-mono">
                      {config.hoverDeltaL >= 0 ? "+" : ""}
                      {config.hoverDeltaL.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-0.18}
                    max={0.18}
                    step={0.01}
                    value={config.hoverDeltaL}
                    onChange={(e) =>
                      setConfig((c) => ({
                        ...c,
                        hoverDeltaL: Number(e.target.value),
                      }))
                    }
                    className="mt-1.5 w-full accent-[#F43F5E]"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
              <h3 className="text-sm font-semibold tracking-tight">
                Saved Mix Presets
              </h3>
              <div className="mt-3 space-y-2">
                {presets.map((p) => (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs transition ${
                      config.id === p.id
                        ? "border-violet-500 bg-violet-500/10 font-semibold"
                        : "border-[var(--border)] hover:bg-[var(--surface-muted)]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play("click");
                        setConfig(p);
                      }}
                      className="flex flex-1 items-center gap-2 text-left"
                    >
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: p.colorA }}
                      />
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: p.colorB }}
                      />
                      <span>{p.name}</span>
                    </button>
                    {p.id.startsWith("custom-") && (
                      <button
                        type="button"
                        onClick={() => deleteMix(p.id)}
                        aria-label={`Delete ${p.name}`}
                        className="ml-2 text-[var(--ink-muted)] hover:text-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 7 Cols: Color Space Ramp Comparator + Code Export */}
          <div className="space-y-6 lg:col-span-7">
            <SpaceRampComparator
              ramps={ramps}
              activeSpace={config.space}
              onSelectSpace={(space) => setConfig((c) => ({ ...c, space }))}
            />
            <MixCodeExport bundle={codeBundle} />
          </div>
        </div>
      </main>

      {/* Multi-Column Footer with Oversized Animated Brand Wordmark */}
      <footer className="mt-10 border-t border-[var(--border)] bg-[var(--surface)] pt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-8 pb-8 sm:grid-cols-4">
            <div className="col-span-2 sm:col-span-1">
              <div className="flex items-center gap-2.5 font-semibold">
                <ColorMixLogo size={28} />
                ColorMixLab
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                Pure JavaScript studio for CSS{" "}
                <code className="apple-mono">color-mix()</code>, Relative Color
                Syntax, and <code className="apple-mono">light-dark()</code>.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Color Spaces
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>in oklch</li>
                <li>in srgb</li>
                <li>in hsl</li>
                <li>Relative oklch(from)</li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Packages
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>RenderJet Stage</li>
                <li>RenderJoy Audio</li>
                <li>FastAPI Mix API</li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Stack
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>Next.js 15 (JavaScript)</li>
                <li>SF Pro Typography</li>
                <li>MIT Open Source</li>
              </ul>
            </div>
          </div>

          <div className="overflow-hidden border-t border-[var(--border)] pt-6 text-center">
            <div className="prism-wordmark select-none text-[clamp(2.8rem,12vw,9.5rem)] font-black leading-[0.88] tracking-tighter">
              COLORMIXLAB
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
