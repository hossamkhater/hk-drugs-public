"use client";

import React from "react";
import { Plus, Minus, Trash2 } from "lucide-react";
import { formatCurrencyEGP } from "@/lib/utils/format";
import type { CartItem, SaleType } from "@/types/cart";

export interface CartItemRowProps {
  item: CartItem;
  onIncrease: (itemId: string, saleType: SaleType) => void;
  onDecrease: (itemId: string, saleType: SaleType) => void;
  onRemove: (itemId: string, saleType: SaleType) => void;
  className?: string;
}

/**
 * Calculator Line Item Row
 */
export function CartItemRow({
  item,
  onIncrease,
  onDecrease,
  onRemove,
  className = "",
}: CartItemRowProps) {
  const saleTypeLabel =
    item.saleType === "pack" ? "عبوة" : item.unitName || "قطعة";

  return (
    <div
      className={`rounded-2xl border border-border bg-surface p-3.5 shadow-2xs transition-all hover:border-accent/50 ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex items-center rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                item.saleType === "pack"
                  ? "bg-accent/12 text-accent-ink border border-accent/25"
                  : "bg-purple-500/12 text-purple-700 dark:text-purple-300 border border-purple-500/25"
              }`}
            >
              {saleTypeLabel}
            </span>
            <span className="text-xs text-text-muted font-medium tnum">
              سعر المفرد: {formatCurrencyEGP(item.unitPrice)}
            </span>
            {item.saleType === "unit" && item.unitsPerPack > 1 && (
              <span className="text-[10px] text-text-muted">
                ({item.unitsPerPack} {item.unitName}/عبوة)
              </span>
            )}
          </div>

          <h4 className="text-sm font-bold text-text leading-snug">
            {item.displayName}
          </h4>
          {item.englishName && (
            <p className="text-[11px] font-mono text-text-muted truncate" dir="ltr">
              {item.englishName}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => onRemove(item.itemId, item.saleType)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-text-muted hover:bg-rose-500/12 hover:text-danger active:scale-95 transition-all"
          title="حذف الصنف"
          aria-label={`حذف ${item.displayName}`}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center justify-between gap-3 pt-2.5 mt-2 border-t border-border/70">
        <div className="inline-flex items-center rounded-xl border border-border bg-muted p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => onDecrease(item.itemId, item.saleType)}
            className="flex h-10 w-10 min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-surface text-text shadow-2xs hover:bg-surface-elevated active:scale-95 transition-all select-none touch-manipulation"
            title="تقليل الكمية"
            aria-label={`تقليل كمية ${item.displayName}`}
          >
            <Minus className="w-4 h-4 stroke-[2.5]" />
          </button>

          <span
            className="w-10 text-center text-sm font-black text-text select-none tnum"
            aria-label={`الكمية ${item.quantity}`}
          >
            {item.quantity}
          </span>

          <button
            type="button"
            onClick={() => onIncrease(item.itemId, item.saleType)}
            className="flex h-10 w-10 min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-accent text-accent-foreground shadow-2xs hover:bg-accent/90 active:scale-95 transition-all select-none touch-manipulation"
            title="زيادة الكمية"
            aria-label={`زيادة كمية ${item.displayName}`}
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="text-left">
          <span className="text-[10px] text-text-muted block font-medium">
            إجمالي الصنف:
          </span>
          <span className="text-base font-black text-accent-ink tnum">
            {formatCurrencyEGP(item.lineTotal)}
          </span>
        </div>
      </div>
    </div>
  );
}
