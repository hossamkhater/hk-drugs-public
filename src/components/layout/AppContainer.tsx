import React, { ElementType, HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface AppContainerProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  as?: ElementType;
  /** Size variant: default is 'md' which constrains to mobile/tablet kiosk width */
  maxWidth?: "sm" | "md" | "lg" | "full";
  className?: string;
}

/**
 * Mobile-First Responsive Application Container
 *
 * Keeps the pharmacy calculator focused and ergonomically centered on all devices,
 * preventing awkward horizontal stretching on wide desktop displays while ensuring
 * full-width usability on mobile handheld screens.
 */
export function AppContainer({
  children,
  as: Component = "div",
  maxWidth = "md",
  className,
  ...props
}: AppContainerProps) {
  const maxWidthClasses = {
    sm: "max-w-md",    // ~448px (compact mobile terminal)
    md: "max-w-xl",    // ~576px (recommended mobile-first pharmacy view)
    lg: "max-w-2xl",   // ~672px (tablet view)
    full: "max-w-full",
  };

  return (
    <Component
      className={cn(
        "w-full mx-auto px-4 sm:px-6",
        maxWidthClasses[maxWidth],
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
