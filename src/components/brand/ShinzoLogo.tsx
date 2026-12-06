"use client";

import React from "react";
import Link from "next/link";

interface ShinzoLogoProps {
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
  href?: string;
  className?: string;
}

const SIZE_MAP = {
  sm: { box: 34, title: "text-base", sub: "text-[9px]" },
  md: { box: 42, title: "text-xl", sub: "text-[10px]" },
  lg: { box: 54, title: "text-2xl", sub: "text-xs" },
};

export function ShinzoIconMark({ size = 40 }: { size?: number }) {
  const gradId = React.useId();
  const glossId = React.useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className="shrink-0 drop-shadow-[0_8px_22px_rgba(114,0,232,0.55)]"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="8"
          y1="8"
          x2="120"
          y2="120"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#E000F5" />
          <stop offset="52%" stopColor="#7200E8" />
          <stop offset="100%" stopColor="#30005F" />
        </linearGradient>
        <linearGradient
          id={glossId}
          x1="16"
          y1="12"
          x2="96"
          y2="72"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="120" height="120" rx="28" fill={`url(#${gradId})`} />
      <rect
        x="6"
        y="6"
        width="116"
        height="116"
        rx="26"
        stroke="rgba(255,255,255,0.24)"
        strokeWidth="2"
      />
      <path
        d="M12 32C12 19.85 21.85 10 34 10H94C106.15 10 116 19.85 116 32V52C92 40 42 40 12 60V32Z"
        fill={`url(#${glossId})`}
      />
      <path
        d="M84.5 34.5H54.2C42.8 34.5 35.5 40.9 35.5 49.8C35.5 59.1 43.2 63.8 57.6 66.2L68.4 68C75.1 69.1 77.8 71.4 77.8 74.9C77.8 78.7 74.1 81.2 66.8 81.2H36.5L32.8 94.5H68.9C82.4 94.5 92.2 87.6 92.2 76.9C92.2 66.6 84.3 61.2 68.7 58.6L58.4 56.9C51.9 55.8 49.6 53.9 49.6 50.7C49.6 47.4 52.8 45.4 59.2 45.4H81.1L84.5 34.5Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function ShinzoLogo({
  size = "md",
  showSubtitle = true,
  href = "/",
  className = "",
}: ShinzoLogoProps) {
  const dims = SIZE_MAP[size];

  const inner = (
    <span className={`inline-flex items-center gap-3 group ${className}`}>
      <span className="transition-transform duration-300 group-hover:scale-105">
        <ShinzoIconMark size={dims.box} />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-[0.18em] text-white ${dims.title}`}
        >
          SHINZO
        </span>
        {showSubtitle && (
          <span
            className={`mt-1 font-medium tracking-[0.22em] text-purple-200/75 uppercase ${dims.sub}`}
          >
            Doorstep Auto Cleaning
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return inner;
  return (
    <Link href={href} aria-label="SHINZO Home">
      {inner}
    </Link>
  );
}
