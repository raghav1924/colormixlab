"use client";

import React from "react";

/**
 * Custom chromatic Venn prism SVG brand mark for ColorMixLab.
 */
export function ColorMixLogo({ size = 36 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="ColorMixLab Logo"
      className="shrink-0"
    >
      <rect x="2" y="2" width="36" height="36" rx="11" fill="#181326" />
      <circle cx="16.5" cy="20" r="8.5" fill="#7C3AED" fillOpacity="0.88" />
      <circle cx="23.5" cy="20" r="8.5" fill="#F43F5E" fillOpacity="0.82" />
      <path
        d="M20 12.6C22.2 14.3 23.5 17 23.5 20C23.5 23 22.2 25.7 20 27.4C17.8 25.7 16.5 23 16.5 20C16.5 17 17.8 14.3 20 12.6Z"
        fill="#FFFFFF"
        fillOpacity="0.92"
      />
    </svg>
  );
}
