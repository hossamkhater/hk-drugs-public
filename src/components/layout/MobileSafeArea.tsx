import React, { ElementType, HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface MobileSafeAreaProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  as?: ElementType;
  /** Apply padding for top status bar / notch */
  top?: boolean;
  /** Apply padding for bottom gesture navigation bar / home indicator */
  bottom?: boolean;
  className?: string;
}

/**
 * Mobile Safe Area Container
 *
 * Ensures critical interaction buttons (such as quick price calculate or clear)
 * are never obscured by native mobile UI elements (iPhone Dynamic Island, Notch,
 * Android gesture bars).
 */
export function MobileSafeArea({
  children,
  as: Component = "div",
  top = false,
  bottom = true,
  className,
  ...props
}: MobileSafeAreaProps) {
  return (
    <Component
      className={cn(
        top && "pt-[env(safe-area-inset-top,0px)]",
        bottom && "pb-[env(safe-area-inset-bottom,0px)]",
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
