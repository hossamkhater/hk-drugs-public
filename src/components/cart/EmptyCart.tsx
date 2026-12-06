"use client";

import React from "react";
import { ShoppingBag } from "lucide-react";

export interface EmptyCartProps {
  className?: string;
}

export function EmptyCart({ className = "" }: EmptyCartProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-2xl border border-dashed border-border bg-muted/40 ${className}`}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/15 text-accent-ink mb-3 shadow-2xs">
        <ShoppingBag className="w-7 h-7" />
      </div>
      <h4 className="text-base font-bold text-text">الحاسبة فارغة</h4>
      <p className="mt-1 text-xs sm:text-sm text-text-muted max-w-xs leading-relaxed">
        أضف أدوية أو منتجات عناية من نتائج البحث بالضغط على زر (+ عبوة) أو (+ شريط/وحدة) لحساب التكلفة التقديرية للروشتة.
      </p>
    </div>
  );
}
