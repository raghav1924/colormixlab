export const INTERPOLATION_SPACES = [
  { id: "oklch", label: "in oklch", badge: "Perceptual" },
  { id: "srgb", label: "in srgb", badge: "Legacy RGB" },
  { id: "hsl", label: "in hsl", badge: "Cylindrical" },
];

export function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
  );
}

function srgbToLinear(c) {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function linearToSrgb(v) {
  const c = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(Math.max(0, v), 1 / 2.4) - 0.055;
  return Math.max(0, Math.min(255, Math.round(c * 255)));
}

export function rgbToOklch(r, g, b) {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);

  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);

  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bOk = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const C = Math.sqrt(a * a + bOk * bOk);
  let H = (Math.atan2(bOk, a) * 180) / Math.PI;
  if (H < 0) H += 360;
  return { L, C, H };
}

export function oklchToRgb(L, C, H) {
  const rad = (H * Math.PI) / 180;
  const a = C * Math.cos(rad);
  const b = C * Math.sin(rad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const lr = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const lg = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const lb = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;

  return {
    r: linearToSrgb(lr),
    g: linearToSrgb(lg),
    b: linearToSrgb(lb),
  };
}

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
  }
  return { h, s, l };
}

function hslToRgb(h, s, l) {
  const hue2rgb = (p, q, t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  if (s === 0) {
    const v = Math.round(l * 255);
    return { r: v, g: v, b: v };
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hn = h / 360;
  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

function lerpHue(h1, h2, t) {
  let diff = h2 - h1;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return (h1 + diff * t + 360) % 360;
}

/**
 * Interpolates between hexA and hexB at ratio t in [0, 1] using oklch, srgb, or hsl.
 */
export function interpolateColor(hexA, hexB, t, space = "oklch") {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);

  if (space === "srgb") {
    return rgbToHex(
      a.r + (b.r - a.r) * t,
      a.g + (b.g - a.g) * t,
      a.b + (b.b - a.b) * t
    );
  }

  if (space === "hsl") {
    const ha = rgbToHsl(a.r, a.g, a.b);
    const hb = rgbToHsl(b.r, b.g, b.b);
    const rgb = hslToRgb(
      lerpHue(ha.h, hb.h, t),
      ha.s + (hb.s - ha.s) * t,
      ha.l + (hb.l - ha.l) * t
    );
    return rgbToHex(rgb.r, rgb.g, rgb.b);
  }

  // Default: perceptual OKLCH
  const oa = rgbToOklch(a.r, a.g, a.b);
  const ob = rgbToOklch(b.r, b.g, b.b);
  const rgb = oklchToRgb(
    oa.L + (ob.L - oa.L) * t,
    oa.C + (ob.C - oa.C) * t,
    lerpHue(oa.H, ob.H, t)
  );
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

/**
 * Generates a 9-step color-mix ramp across all 3 spaces for side-by-side comparison.
 */
export function buildMixComparisonRamps(hexA, hexB, steps = 9) {
  const result = {};
  for (const sp of INTERPOLATION_SPACES) {
    const swatches = [];
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      swatches.push({
        pct: Math.round((1 - t) * 100),
        hex: interpolateColor(hexA, hexB, t, sp.id),
      });
    }
    result[sp.id] = swatches;
  }
  return result;
}

/**
 * Generates native CSS (color-mix + Relative Color Syntax + light-dark()),
 * React, and Tailwind v4 code.
 */
export function generateColorMixCode(config) {
  const mixedHex = interpolateColor(
    config.colorA,
    config.colorB,
    1 - config.mixPct / 100,
    config.space
  );

  const css = `:root {
  color-scheme: light dark;
  --brand-a: ${config.colorA};
  --brand-b: ${config.colorB};

  /* Native CSS color-mix() in ${config.space} */
  --brand-mix: color-mix(in ${config.space}, var(--brand-a) ${config.mixPct}%, var(--brand-b));

  /* Relative Color Syntax (RCS) */
  --brand-hover: oklch(from var(--brand-mix) calc(l ${config.hoverDeltaL >= 0 ? "+" : "-"} ${Math.abs(config.hoverDeltaL).toFixed(2)}) c h);
  --brand-tint: oklch(from var(--brand-mix) l c h / 0.14);

  /* Dual-theme light-dark() semantic surface */
  --surface-card: light-dark(#ffffff, #14121b);
  --ink-primary: light-dark(#181326, #f5f3ff);
}`;

  const react = `export function ColorMixCard() {
  return (
    <div
      style={{
        backgroundColor: "light-dark(#ffffff, #14121b)",
        borderColor: "oklch(from ${mixedHex} l c h / 0.35)",
      }}
      className="rounded-2xl border p-5"
    >
      <button
        style={{
          backgroundColor: "color-mix(in ${config.space}, ${config.colorA} ${config.mixPct}%, ${config.colorB})",
        }}
        className="rounded-full px-4 py-2 text-xs font-semibold text-white"
      >
        Mixed Token (${mixedHex})
      </button>
    </div>
  );
}`;

  const tailwind = `/* Tailwind CSS v4 + native color-mix() & light-dark() */
<button className="bg-[color-mix(in_${config.space},${config.colorA}_${config.mixPct}%,${config.colorB})] hover:bg-[oklch(from_var(--brand-mix)_calc(l-0.08)_c_h)] text-white rounded-full px-4 py-2">
  Dynamic Mix CTA
</button>`;

  return { css, react, tailwind, mixedHex };
}
