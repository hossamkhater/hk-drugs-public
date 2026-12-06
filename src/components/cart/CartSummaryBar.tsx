"use client";

import React from "react";
import { ShoppingBag, ChevronUp } from "lucide-react";
import { formatCurrencyEGP } from "@/lib/utils/format";
import { useCart } from "@/hooks/useCart";

export interface CartSummaryBarProps {
  isHiddenOnMobile?: boolean;
  className?: string;
}

/**
 * Fixed Bottom Prescription / Items Calculator Summary Bar
 */
export function CartSummaryBar({
  isHiddenOnMobile = false,
  className = "",
}: CartSummaryBarProps) {
  const { summary, openDrawer } = useCart();
  const { itemsCount, totalUnitsCount, grandTotal } = summary;

  return (
    <aside
      aria-label="شريط حاسبة الروشتة والأصناف"
      className={`fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur-md border-t border-border shadow-lg pb-[env(safe-area-inset-bottom,0px)] transition-all duration-200 ease-out ${
        isHiddenOnMobile
          ? "translate-y-full opacity-0 pointer-events-none md:translate-y-0 md:opacity-100 md:pointer-events-auto"
          : "translate-y-0 opacity-100"
      } ${className}`}
    >
      <div className="mx-auto max-w-xl px-4 py-2.5 sm:py-3">
        <button
          type="button"
          onClick={openDrawer}
          className="w-full min-h-[50px] rounded-2xl bg-primary text-primary-foreground border border-border/40 dark:bg-surface-elevated dark:border-border px-4 py-2.5 flex items-center justify-between shadow-md active:scale-[0.99] transition-all touch-manipulation select-none"
          aria-label="عرض حاسبة الروشتة والأصناف"
        >
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground shadow-2xs">
              <ShoppingBag className="w-5 h-5" />
              {itemsCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-[11px] font-black text-slate-950 border-2 border-primary dark:border-surface-elevated">
                  {itemsCount}
                </span>
              )}
            </div>

            <div className="text-right">
              <span className="text-xs font-bold text-primary-foreground/95 dark:text-text block">
                حاسبة الروشتة: {itemsCount.toLocaleString("ar-EG")} صنف (
                {totalUnitsCount.toLocaleString("ar-EG")} وحدة)
              </span>
              <span className="text-[11px] text-primary-foreground/75 dark:text-text-muted block">
                {itemsCount > 0
                  ? "انقر لعرض التفاصيل وتعديل الكميات"
                  : "أضف أصنافاً لحساب التكلفة التقديرية"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="text-left">
              <span className="text-[10px] text-primary-foreground/75 dark:text-text-muted block font-medium">
                الإجمالي التقديري:
              </span>
              <span className="text-base sm:text-lg font-black text-accent-soft tnum">
                {formatCurrencyEGP(grandTotal)}
              </span>
            </div>
            <ChevronUp className="w-5 h-5 text-primary-foreground/75 dark:text-text-muted mr-1" />
          </div>
        </button>
      </div>
    </aside>
  );
}
