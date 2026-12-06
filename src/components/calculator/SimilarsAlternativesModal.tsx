"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  X,
  Layers,
  ArrowLeftRight,
  AlertTriangle,
  FlaskConical,
  Building2,
  Plus,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { formatCurrencyEGP, roundCurrency } from "@/lib/utils/format";
import { resolveUnitPrice } from "@/lib/products/pricing";
import { useSimilarsAlternativesQuery } from "@/hooks/useCalculatorSearch";
import type { CatalogItem } from "@/types/catalog";
import type { SaleType } from "@/types/cart";

export interface SimilarsAlternativesModalProps {
  item: CatalogItem | null;
  initialTab: "similars" | "alternatives";
  onClose: () => void;
  onAddToCart: (item: CatalogItem, saleType: SaleType) => void;
}

const PAGE_STEP = 40;

/**
 * Similars (مثائل) & Alternatives (بدائل) Comparison Sheet/Modal
 */
export function SimilarsAlternativesModal({
  item,
  initialTab,
  onClose,
  onAddToCart,
}: SimilarsAlternativesModalProps) {
  const [activeTab, setActiveTab] = useState<"similars" | "alternatives">(
    initialTab
  );
  const [sameFormOnlyInSimilars, setSameFormOnlyInSimilars] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_STEP);

  useEffect(() => {
    setActiveTab(initialTab);
    setSameFormOnlyInSimilars(false);
    setVisibleLimit(PAGE_STEP);
  }, [item?.i, initialTab]);

  useEffect(() => {
    setVisibleLimit(PAGE_STEP);
  }, [activeTab, sameFormOnlyInSimilars]);

  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [item, onClose]);

  const { data, isLoading } = useSimilarsAlternativesQuery(item);

  const similarsList = useMemo(() => {
    const raw = data?.similars || [];
    if (!sameFormOnlyInSimilars || !item?.normForm) return raw;
    return raw.filter((candidate) => candidate.normForm === item.normForm);
  }, [data?.similars, sameFormOnlyInSimilars, item?.normForm]);

  const alternativesList = useMemo(() => {
    return data?.alternatives || [];
  }, [data?.alternatives]);

  if (!item) return null;

  const activeList = activeTab === "similars" ? similarsList : alternativesList;
  const visibleItems = activeList.slice(0, visibleLimit);
  const hasMore = activeList.length > visibleLimit;

  const renderComparisonCard = (
    candidate: CatalogItem,
    mode: "similars" | "alternatives"
  ) => {
    const hasUnits = candidate.u > 1;
    const candidateUnitPrice = hasUnits
      ? resolveUnitPrice(candidate.p, candidate.u)
      : candidate.p;
    const priceDiff = roundCurrency(candidate.p - item.p);
    const isSameForm =
      Boolean(item.normForm) && candidate.normForm === item.normForm;

    return (
      <div
        key={candidate.i}
        className="rounded-2xl border border-border bg-surface p-3.5 shadow-2xs space-y-2.5"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              {candidate.f && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                    isSameForm
                      ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                      : "bg-muted text-text-muted border-border"
                  }`}
                >
                  {mode === "alternatives" && isSameForm && (
                    <CheckCircle2 className="w-3 h-3" />
                  )}
                  <span>
                    {mode === "alternatives" && isSameForm
                      ? `نفس الشكل (${candidate.f})`
                      : candidate.f}
                  </span>
                </span>
              )}

              {priceDiff < 0 && (
                <span className="inline-flex items-center rounded-full bg-emerald-500/12 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300 tnum">
                  أوفر بـ {formatCurrencyEGP(Math.abs(priceDiff))}
                </span>
              )}
              {priceDiff === 0 && (
                <span className="inline-flex items-center rounded-full bg-muted border border-border px-2 py-0.5 text-[10px] font-bold text-text-muted">
                  نفس السعر
                </span>
              )}
              {priceDiff > 0 && (
                <span className="inline-flex items-center rounded-full bg-amber-500/12 border border-amber-500/30 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300 tnum">
                  +{formatCurrencyEGP(priceDiff)}
                </span>
              )}
            </div>

            <h4 className="text-sm font-extrabold text-text leading-snug pt-0.5">
              {candidate.na}
            </h4>
            {candidate.ne && (
              <p className="text-[11px] font-mono text-text-muted" dir="ltr">
                {candidate.ne}
              </p>
            )}
          </div>

          <div className="text-left shrink-0">
            <span className="text-base font-black text-accent-ink tnum block">
              {formatCurrencyEGP(candidate.p)}
            </span>
            {hasUnits && (
              <span className="text-[10px] text-text-muted font-semibold tnum block">
                {formatCurrencyEGP(candidateUnitPrice)} / {candidate.un}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-text-muted">
          {mode === "alternatives" && candidate.a && (
            <div className="inline-flex items-center gap-1 text-text font-semibold max-w-full">
              <FlaskConical className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="truncate" dir="ltr">
                {candidate.a}
              </span>
            </div>
          )}

          {candidate.c && (
            <div className="inline-flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 shrink-0" />
              <span>{candidate.c}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 pt-2 border-t border-border/60">
          <button
            type="button"
            onClick={() => onAddToCart(candidate, "pack")}
            className="flex-1 min-h-[38px] px-3 rounded-xl bg-accent text-accent-foreground text-xs font-extrabold hover:bg-accent/90 active:scale-95 transition-all flex items-center justify-center gap-1 touch-manipulation"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>+ عبوة</span>
          </button>

          {hasUnits && (
            <button
              type="button"
              onClick={() => onAddToCart(candidate, "unit")}
              className="flex-1 min-h-[38px] px-3 rounded-xl bg-muted text-text border border-border text-xs font-extrabold hover:bg-border/60 active:scale-95 transition-all flex items-center justify-center gap-1 touch-manipulation"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3] text-accent-ink" />
              <span>+ {candidate.un}</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center items-center bg-slate-950/65 dark:bg-slate-950/80 backdrop-blur-xs sm:p-4 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="similars-modal-title"
    >
      <div className="flex-1 w-full sm:hidden" onClick={onClose} />

      <div className="relative w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-background shadow-2xl border border-border overflow-hidden">
        {/* Mobile Handle */}
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden bg-surface">
          <div className="h-1.5 w-12 rounded-full bg-border" />
        </div>

        {/* Header with Reference Item Summary */}
        <div className="px-4 sm:px-5 py-3.5 bg-surface border-b border-border space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent/15 text-accent-ink border border-accent/30">
                  الصنف المرجعي
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-muted text-text-muted border border-border">
                  {item.g}
                </span>
                {item.f && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-muted text-text border border-border">
                    {item.f}
                  </span>
                )}
              </div>

              <h3
                id="similars-modal-title"
                className="text-base font-extrabold text-text leading-snug pt-1"
              >
                {item.na}
              </h3>

              <div className="flex items-center gap-3 flex-wrap text-xs text-text-muted">
                <span className="font-black text-accent-ink tnum">
                  {formatCurrencyEGP(item.p)}
                </span>
                {item.u > 1 && (
                  <span className="tnum">
                    ({formatCurrencyEGP(resolveUnitPrice(item.p, item.u))} /{" "}
                    {item.un})
                  </span>
                )}
                {item.a && (
                  <span className="inline-flex items-center gap-1 font-semibold text-text" dir="ltr">
                    <FlaskConical className="w-3.5 h-3.5 text-accent-ink shrink-0" />
                    {item.a}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-text-muted hover:bg-muted hover:text-text active:scale-95 transition-all"
              aria-label="إغلاق نافذة المقارنة"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tabs: Similars vs Alternatives */}
          <div className="grid grid-cols-2 gap-2" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "similars"}
              onClick={() => setActiveTab("similars")}
              className={`min-h-[42px] px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === "similars"
                  ? "bg-accent text-accent-foreground shadow-xs"
                  : "bg-muted text-text-muted hover:text-text border border-border"
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>مثائل (نفس المادة)</span>
              <span
                className={`rounded-md px-1.5 py-0.2 text-[11px] font-black tnum ${
                  activeTab === "similars"
                    ? "bg-accent-foreground/15 text-accent-foreground"
                    : "bg-surface text-text-muted"
                }`}
              >
                {(data?.similars.length ?? 0).toLocaleString("ar-EG")}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "alternatives"}
              onClick={() => setActiveTab("alternatives")}
              className={`min-h-[42px] px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === "alternatives"
                  ? "bg-primary text-primary-foreground dark:bg-amber-500 dark:text-slate-950 shadow-xs"
                  : "bg-muted text-text-muted hover:text-text border border-border"
              }`}
            >
              <ArrowLeftRight className="w-4 h-4 shrink-0" />
              <span>بدائل (نفس التصنيف)</span>
              <span
                className={`rounded-md px-1.5 py-0.2 text-[11px] font-black tnum ${
                  activeTab === "alternatives"
                    ? "bg-white/20 dark:bg-slate-950/20"
                    : "bg-surface text-text-muted"
                }`}
              >
                {(data?.alternatives.length ?? 0).toLocaleString("ar-EG")}
              </span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {activeTab === "similars" ? (
            <div className="space-y-2">
              <div className="rounded-xl border border-accent/25 bg-accent/8 px-3 py-2 text-xs text-text flex flex-wrap items-center justify-between gap-2">
                <span>
                  أدوية تطابق نفس المادة الفعالة مرتبة من الأقل إلى الأعلى سعراً.
                </span>
                {item.f && (data?.similars.length || 0) > 0 && (
                  <button
                    type="button"
                    onClick={() => setSameFormOnlyInSimilars((v) => !v)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition-colors ${
                      sameFormOnlyInSimilars
                        ? "bg-accent text-accent-foreground border-accent"
                        : "bg-surface text-text-muted border-border hover:text-text"
                    }`}
                  >
                    نفس الشكل ({item.f}) فقط
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div
              role="alert"
              className="rounded-2xl border border-amber-500/45 bg-amber-500/12 p-3.5 flex items-start gap-2.5 text-xs text-amber-950 dark:text-amber-200 leading-relaxed"
            >
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-extrabold">
                  تحذير طبي هام: البدائل تحتوي على مواد فعالة مختلفة
                </p>
                <p>
                  هذه القائمة تعرض أدوية ضمن نفس التصنيف العلاجي ({item.g}) بمادة فعالة مختلفة مع أولوية للشكل الصيدلي المطابق، ولا يجوز استخدام أي بديل إلا بعد استشارة الطبيب أو الصيدلي المختص.
                </p>
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs font-bold text-text-muted">
              <Loader2 className="w-6 h-6 animate-spin text-accent" />
              <span>جاري البحث في الدليل المحلي...</span>
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center space-y-1">
              <p className="text-sm font-bold text-text">
                {activeTab === "similars"
                  ? "لا توجد مثائل أخرى مسجلة لنفس المادة الفعالة"
                  : "لا توجد بدائل مسجلة في نفس التصنيف العلاجي"}
              </p>
              <p className="text-xs text-text-muted">
                {sameFormOnlyInSimilars
                  ? "جرّب إلغاء فلتر نفس الشكل الصيدلي لعرض جميع المثائل المتاحة."
                  : "تأكد من استشارة الصيدلي حول البدائل المناسبة."}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {visibleItems.map((candidate) =>
                renderComparisonCard(candidate, activeTab)
              )}

              {hasMore && (
                <button
                  type="button"
                  onClick={() => setVisibleLimit((prev) => prev + PAGE_STEP)}
                  className="w-full min-h-[44px] rounded-xl border border-border bg-surface hover:bg-muted text-xs font-extrabold text-accent-ink transition-colors"
                >
                  عرض المزيد ({(activeList.length - visibleLimit).toLocaleString("ar-EG")} صنف متبقي)
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
