import React, { ReactNode } from "react";
import { AppHeader } from "./AppHeader";
import { AppContainer } from "./AppContainer";
import { MobileSafeArea } from "./MobileSafeArea";
import { cn } from "@/lib/utils/cn";

export interface PageWrapperProps {
  children: ReactNode;
  /** Whether to render the standard AppHeader */
  showHeader?: boolean;
  /** Collapses AppHeader cleanly on mobile (< md) during Search Focus Mode */
  collapseHeaderOnMobile?: boolean;
  /** Custom header title */
  headerTitle?: string;
  /** Custom header subtitle */
  headerSubtitle?: string;
  /** Custom action slot in the header */
  headerActions?: ReactNode;
  /** Optional sticky bottom element (e.g. Total Calculator Bar) */
  bottomBar?: ReactNode;
  /** Additional main container styling */
  className?: string;
}

/**
 * Master Page Wrapper
 *
 * Uses semantic theme tokens (bg-background, text-text) so Light & Dark modes
 * apply seamlessly across all pages while preserving mobile search collapse transitions.
 */
export function PageWrapper({
  children,
  showHeader = true,
  collapseHeaderOnMobile = false,
  headerTitle,
  headerSubtitle,
  headerActions,
  bottomBar,
  className,
}: PageWrapperProps) {
  return (
    <div className="min-h-screen min-h-dvh flex flex-col bg-background text-text selection:bg-accent/25 selection:text-accent-ink">
      {showHeader && (
        <div
          className={cn(
            "grid transition-[grid-template-rows,opacity,transform] duration-200 ease-out",
            collapseHeaderOnMobile
              ? "grid-rows-[0fr] opacity-0 -translate-y-2 pointer-events-none overflow-hidden md:grid-rows-[1fr] md:opacity-100 md:translate-y-0 md:pointer-events-auto md:overflow-visible"
              : "grid-rows-[1fr] opacity-100 translate-y-0 overflow-visible"
          )}
        >
          <div
            className={cn(
              "min-h-0",
              collapseHeaderOnMobile ? "overflow-hidden md:overflow-visible" : "overflow-visible"
            )}
          >
            <AppHeader title={headerTitle} subtitle={headerSubtitle} actions={headerActions} />
          </div>
        </div>
      )}

      <main className={cn("flex-1 py-4 sm:py-6", className)}>
        <AppContainer>
          {children}
        </AppContainer>
      </main>

      {bottomBar && (
        <div className="sticky bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur-md shadow-lg">
          <AppContainer>
            {bottomBar}
          </AppContainer>
          <MobileSafeArea bottom />
        </div>
      )}

      {!bottomBar && <MobileSafeArea bottom className="h-4" />}
    </div>
  );
}
