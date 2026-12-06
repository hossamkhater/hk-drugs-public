"use client";

import React from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export interface ClearCartDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

/**
 * Confirmation Dialog for clearing the prescription calculator
 */
export function ClearCartDialog({
  isOpen,
  onClose,
  onConfirm,
}: ClearCartDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-xl animate-in zoom-in-95 duration-150 space-y-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="clear-cart-title"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/12 text-amber-600 dark:text-amber-400 border border-amber-500/30">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 id="clear-cart-title" className="text-base font-bold text-text">
              هل تريد تفريغ الحاسبة؟
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-text-muted leading-relaxed">
              سيتم حذف جميع الأصناف المضافة في الحاسبة الحالية للبدء بحساب جديد.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onClose}
            className="flex-1 text-xs"
          >
            إلغاء
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={onConfirm}
            className="flex-1 text-xs font-bold"
          >
            <RotateCcw className="w-3.5 h-3.5 ml-1" />
            <span>تأكيد التفريغ</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
