"use client";

import React from "react";
import {
  Plus,
  FlaskConical,
  Building2,
  Layers,
  ArrowLeftRight,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatCurrencyEGP } from "@/lib/utils/format";
import { resolveUnitPrice } from "@/lib/products/pricing";
import { SearchService } from "@/lib/calculator/search.service";
import type { CatalogItem } from "@/types/catalog";
import type { SaleType } from "@/types/cart";

export interface CatalogItemCardProps {
  item: CatalogItem;
  onAddToCart: (item: CatalogItem, saleType: SaleType) => void;
  onOpenComparison: (item: CatalogItem, initialTab: "similars" | "alternatives") => void;
  onSelectGroup?: (group: string) => void;
  className?: string;
}

/**
 * Public Drug & Cosmetics Catalog Result Card
 *
 * Displays:
 * - Official pack price (`p`) & calculated unit price (`p / u` when `u > 1`)
 * - Category/group (`g`), dosage form (`f`), active ingredient (`a`), company (`c`)
 * - Calculator add buttons (`+ عبوة` and `+ ${un}` when `u > 1`)
 * - Similars (`مثائل`) & Alternatives (`بدائل`) buttons on medicine cards (`t === 0`) with active ingredient (`a`)
 */
export function CatalogItemCard({
  item,
  onAddToCart,
  onOpenComparison,
  onSelectGroup,
  className = "",
}: CatalogItemCardProps) {
  const isMedicine = item.t === 0;
  const hasUnits = item.u > 1;
  const unitPrice = hasUnits ? resolveUnitPrice(item.p, item.u) : item.p;
  const hasActiveIngredient = Boolean(isMedicine && item.a && item.canonAi);

  const { similarsCount, alternativesCount } = hasActiveIngredient
    ? SearchService.getCardComparisonCounts(item)
    : { similarsCount: 0, alternativesCount: 0 };

  return (
    <article
      className={`rounded-2xl border border-border bg-surface p-3 md:p-4 shadow-2xs hover:border-accent/50 transition-all space-y-2.5 ${className}`}
    >
      {/* Top Meta Badges */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <Badge
            variant={isMedicine ? "primary" : "secondary"}
            className="text-[10px] py-0 px-2 font-bold"
          >
            {isMedicine ? "دواء" : "عناية وتجميل"}
          </Badge>

          <button
            type="button"
            onClick={() => onSelectGroup?.(item.g)}
            className="inline-flex items-center rounded-full border border-border bg-muted/80 px-2 py-0 text-[10px] font-semibold text-text-muted hover:border-accent hover:text-accent-ink transition-colors"
            title={`تصفية حسب ${item.g}`}
          >
            {item.g}
          </button>

          {item.f && (
            <span className="inline-flex items-center rounded-full border border-border/70 bg-surface-elevated px-2 py-0 text-[10px] font-semibold text-text">
              {item.f}
            </span>
          )}
        </div>

        <span
          className="font-mono text-[10px] text-text-muted/80 shrink-0"
          dir="ltr"
        >
          #{item.i}
        </span>
      </div>

      {/* Item Names & Active Ingredient / Company */}
      <div className="space-y-1">
        <h3 className="text-sm md:text-base font-extrabold text-text leading-snug">
          {item.na}
        </h3>

        {item.ne && (
          <p
            className="text-[11px] md:text-xs font-mono text-text-muted leading-snug"
            dir="ltr"
          >
            {item.ne}
          </p>
        )}

        {(item.a || item.c) && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-[11px] text-text-muted">
            {item.a && (
              <div className="inline-flex items-center gap-1 min-w-0 max-w-full">
                <FlaskConical className="w-3.5 h-3.5 text-accent-ink shrink-0" />
                <span className="font-semibold text-text truncate" dir="ltr">
                  {item.a}
                </span>
              </div>
            )}

            {item.c && (
              <div className="inline-flex items-center gap-1 min-w-0">
                <Building2 className="w-3.5 h-3.5 text-text-muted shrink-0" />
                <span className="truncate">{item.c}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Pricing & Calculator Actions Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-border/70">
        <div className="flex items-center gap-4 flex-wrap">
          <div>
            <span className="text-[10px] text-text-muted block font-medium">
              سعر العبوة الرسمي:
            </span>
            <span className="text-base md:text-lg font-black text-text tnum">
              {formatCurrencyEGP(item.p)}
            </span>
          </div>

          {hasUnits && (
            <div className="border-r border-border pr-3.5">
              <span className="text-[10px] text-text-muted block font-medium">
                سعر {item.un} ({item.u} {item.un}/عبوة):
              </span>
              <span className="text-sm md:text-base font-extrabold text-accent-ink tnum">
                {formatCurrencyEGP(unitPrice)}
              </span>
            </div>
          )}
        </div>

        {/* Add to Prescription Calculator Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onAddToCart(item, "pack")}
            className="flex-1 sm:flex-none min-h-[44px] px-3.5 rounded-xl bg-accent text-accent-foreground text-xs font-extrabold shadow-2xs hover:bg-accent/90 active:scale-95 transition-all flex items-center justify-center gap-1 touch-manipulation select-none"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>عبوة</span>
          </button>

          {hasUnits && (
            <button
              type="button"
              onClick={() => onAddToCart(item, "unit")}
              className="flex-1 sm:flex-none min-h-[44px] px-3.5 rounded-xl bg-muted text-text border border-border text-xs font-extrabold hover:bg-border/60 active:scale-95 transition-all flex items-center justify-center gap-1 touch-manipulation select-none"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3] text-accent-ink" />
              <span>{item.un}</span>
            </button>
          )}
        </div>
      </div>

      {/* Similars & Alternatives Triggers (Only for Medicines with Active Ingredient) */}
      {hasActiveIngredient && (
        <div className="flex items-center gap-2 pt-2 border-t border-border/60">
          <button
            type="button"
            onClick={() => onOpenComparison(item, "similars")}
            className="flex-1 min-h-[40px] px-3 rounded-xl border border-accent/35 bg-accent/10 text-accent-ink hover:bg-accent/18 text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-98 transition-all touch-manipulation"
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>مثائل</span>
            <span className="rounded-md bg-accent/20 px-1.5 py-0.2 text-[10px] font-black tnum">
              {similarsCount.toLocaleString("ar-EG")}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenComparison(item, "alternatives")}
            className="flex-1 min-h-[40px] px-3 rounded-xl border border-border bg-surface-elevated text-text hover:border-accent/50 hover:bg-muted text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-98 transition-all touch-manipulation"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>بدائل</span>
            <span className="rounded-md bg-muted px-1.5 py-0.2 text-[10px] font-black text-text-muted tnum">
              {alternativesCount.toLocaleString("ar-EG")}
            </span>
          </button>
        </div>
      )}
    </article>
  );
}
