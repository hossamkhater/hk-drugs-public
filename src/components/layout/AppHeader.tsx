import React, { ReactNode } from "react";
import { PharmacyLogo } from "@/components/shared/PharmacyLogo";
import { ThemeToggle } from "@/components/theme";
import { cn } from "@/lib/utils/cn";

export interface AppHeaderProps {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}

/**
 * Sticky Application Header for HK Public Drug & Cosmetics Price Guide
 */
export function AppHeader({
  title = "دليل أسعار الأدوية والعناية",
  subtitle = "دليل مصر العام • يعمل بدون إنترنت",
  actions,
  className,
}: AppHeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b border-border bg-surface/95 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md shadow-xs transition-colors",
        className
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-xl items-center justify-between gap-2 px-4 sm:px-6">
        {/* Right side in RTL: HK Brand Logo + Title */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <PharmacyLogo size={38} />
          <div className="flex flex-col min-w-0">
            <h1 className="truncate text-sm sm:text-base font-extrabold tracking-tight text-text leading-tight">
              {title}
            </h1>
            <span className="truncate text-[11px] text-accent-ink font-bold leading-none mt-0.5">
              {subtitle}
            </span>
          </div>
        </div>

        {/* Left side in RTL: ThemeToggle + Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />
          {actions}
        </div>
      </div>
    </header>
  );
}
