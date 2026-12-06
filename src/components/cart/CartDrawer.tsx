"use client";

import React, { useState, useEffect } from "react";
import { X, Trash2, ShoppingBag, Info } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { CartItemRow } from "./CartItemRow";
import { CartTotals } from "./CartTotals";
import { ClearCartDialog } from "./ClearCartDialog";
import { EmptyCart } from "./EmptyCart";
import { Button } from "@/components/ui/Button";

export interface CartDrawerProps {
  onFocusSearch?: () => void;
}

/**
 * Prescription & Items Calculator Bottom Sheet / Drawer
 */
export function CartDrawer({ onFocusSearch }: CartDrawerProps) {
  const {
    items,
    summary,
    isDrawerOpen,
    closeDrawer,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isDrawerOpen) {
        closeDrawer();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  useEffect(() => {
    if (isDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isDrawerOpen]);

  const handleConfirmClear = () => {
    clearCart();
    setIsClearDialogOpen(false);
    closeDrawer();
    if (onFocusSearch) {
      setTimeout(() => onFocusSearch(), 100);
    }
  };

  if (!isDrawerOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-950/60 dark:bg-slate-950/75 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
      >
        <div className="flex-1" onClick={closeDrawer} />

        <div className="relative w-full max-w-xl mx-auto max-h-[92dvh] flex flex-col rounded-t-3xl bg-background shadow-2xl animate-in slide-in-from-bottom duration-250 border-t border-border">
          <div className="flex justify-center pt-2.5 pb-1">
            <div className="h-1.5 w-12 rounded-full bg-border" />
          </div>

          <div className="px-5 py-3 border-b border-border bg-surface">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/15 text-accent-ink">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h3
                    id="cart-drawer-title"
                    className="text-base font-extrabold text-text"
                  >
                    حاسبة الروشتة والأصناف
                  </h3>
                  <span className="text-xs text-text-muted font-medium">
                    {summary.itemsCount.toLocaleString("ar-EG")} صنف (
                    {summary.totalUnitsCount.toLocaleString("ar-EG")} وحدة)
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {items.length > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsClearDialogOpen(true)}
                    className="text-xs font-bold text-danger border-rose-500/35 hover:bg-rose-500/10 h-9"
                    title="تفريغ الحاسبة"
                  >
                    <Trash2 className="w-3.5 h-3.5 ml-1" />
                    <span>تفريغ</span>
                  </Button>
                )}

                <button
                  type="button"
                  onClick={closeDrawer}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-text-muted hover:bg-muted hover:text-text active:scale-95 transition-all"
                  aria-label="إغلاق الحاسبة"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {items.length === 0 ? (
              <EmptyCart />
            ) : (
              <>
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold text-text-muted px-1">
                    الأصناف المضافة:
                  </h4>
                  {items.map((item) => (
                    <CartItemRow
                      key={`${item.itemId}-${item.saleType}`}
                      item={item}
                      onIncrease={increaseQuantity}
                      onDecrease={decreaseQuantity}
                      onRemove={removeItem}
                    />
                  ))}
                </div>

                <CartTotals summary={summary} />

                <div className="rounded-xl border border-border/80 bg-surface p-3 flex items-start gap-2 text-[11px] text-text-muted leading-relaxed">
                  <Info className="w-4 h-4 text-accent-ink shrink-0 mt-0.5" />
                  <span>
                    الأسعار المعروضة استرشادية وفقاً لبيانات الدليل المتاحة وقد تختلف في الصيدليات. لا تغني هذه الحاسبة عن استشارة الطبيب أو الصيدلي.
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-surface border-t border-border">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={closeDrawer}
              className="w-full font-bold text-sm h-12"
            >
              متابعة البحث وإضافة أصناف
            </Button>
          </div>
        </div>
      </div>

      <ClearCartDialog
        isOpen={isClearDialogOpen}
        onClose={() => setIsClearDialogOpen(false)}
        onConfirm={handleConfirmClear}
      />
    </>
  );
}
