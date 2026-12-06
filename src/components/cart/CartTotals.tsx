"use client";

import React from "react";
import { formatCurrencyEGP } from "@/lib/utils/format";
import type { CartSummary } from "@/types/cart";

export interface CartTotalsProps {
  summary: CartSummary;
  className?: string;
}

/**
 * Prescription Calculator Summary Totals
 */
export function CartTotals({ summary, className = "" }: CartTotalsProps) {
  const { itemsCount, totalUnitsCount, grandTotal } = summary;

  return (
    <div
      className={`rounded-2xl border border-border bg-muted/60 p-4 space-y-2 shadow-2xs ${className}`}
    >
      <div className="flex items-center justify-between text-xs text-text-muted font-medium">
        <span>عدد البنود المختارة:</span>
        <span className="font-bold text-text tnum">
          {itemsCount.toLocaleString("ar-EG")} صنف
        </span>
      </div>

      <div className="flex items-center justify-between text-xs text-text-muted font-medium">
        <span>إجمالي الكميات (عبوات/وحدات):</span>
        <span className="font-bold text-text tnum">
          {totalUnitsCount.toLocaleString("ar-EG")}
        </span>
      </div>

      <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
        <span className="text-sm font-extrabold text-text">
          الإجمالي التقديري:
        </span>
        <span className="text-xl sm:text-2xl font-black text-accent-ink tnum">
          {formatCurrencyEGP(grandTotal)}
        </span>
      </div>
    </div>
  );
}
