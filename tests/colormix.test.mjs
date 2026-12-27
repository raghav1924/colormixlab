import test from "node:test";
import assert from "node:assert/strict";
import {
  buildMixComparisonRamps,
  generateColorMixCode,
  interpolateColor,
} from "../lib/colorMixEngine.js";
import { BUILTIN_MIXES } from "../lib/presets.js";

test("interpolateColor preserves endpoints and differentiates oklch vs srgb midpoint", () => {
  assert.equal(interpolateColor("#7C3AED", "#F43F5E", 0, "oklch"), "#7c3aed");
  const midOklch = interpolateColor("#06B6D4", "#F59E0B", 0.5, "oklch");
  const midSrgb = interpolateColor("#06B6D4", "#F59E0B", 0.5, "srgb");
  assert.notEqual(midOklch, midSrgb);
});

test("buildMixComparisonRamps generates 9 swatches per color space", () => {
  const ramps = buildMixComparisonRamps("#7C3AED", "#F43F5E", 9);
  assert.equal(ramps.oklch.length, 9);
  assert.equal(ramps.srgb.length, 9);
  assert.equal(ramps.hsl.length, 9);
});

test("generateColorMixCode emits color-mix(), oklch(from ...), and light-dark()", () => {
  const bundle = generateColorMixCode(BUILTIN_MIXES[0]);
  assert.match(bundle.css, /color-mix\(in oklch/);
  assert.match(bundle.css, /oklch\(from var\(--brand-mix\)/);
  assert.match(bundle.css, /light-dark\(/);
  assert.match(bundle.tailwind, /color-mix\(in_oklch/);
});
