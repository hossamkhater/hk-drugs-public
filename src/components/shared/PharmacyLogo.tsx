import React from "react";
import { cn } from "@/lib/utils/cn";

interface PharmacyLogoProps {
  className?: string;
  size?: number;
}

/**
 * Official HK Brand Identity Logo
 *
 * Uses the derived HK emblem asset (HK monogram + Mortar & Pestle + Botanical leaf
 * on Deep Navy #0F2942) cached offline for instant rendering across all screens.
 */
export function PharmacyLogo({ className = "", size = 36 }: PharmacyLogoProps) {
  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#0F2942] border border-border/80 shadow-xs ring-1 ring-accent/20",
        className
      )}
      style={{ width: size, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/icons/hk-logo.png"
        alt="شعار HK لصيدلية حاسبة الأسعار"
        width={size}
        height={size}
        className="h-full w-full object-contain select-none"
        draggable={false}
      />
    </div>
  );
}
