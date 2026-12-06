"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Wifi,
  WifiOff,
  RefreshCw,
  Database,
  AlertCircle,
  Loader2,
  ChevronDown,
} from "lucide-react";
import {
  formatRelativeTimeArabic,
  formatExactDateTimeArabic,
} from "@/lib/utils/arabic";
import { useOfflineSync } from "@/hooks/useOfflineSync";

export interface SyncStatusBarProps {
  className?: string;
  syncState?: ReturnType<typeof useOfflineSync>;
}

/**
 * Compact Arabic RTL Offline Catalog & Sync Status Bar
 */
export function SyncStatusBar({ className = "", syncState }: SyncStatusBarProps) {
  const localSyncState = useOfflineSync();
  const state = syncState || localSyncState;

  const {
    isOnline,
    isSyncing,
    syncProgress,
    syncError,
    catalogVersion,
    manifest,
    lastSyncedAt,
    storedCount,
    triggerSync,
  } = state;

  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isDetailsOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setIsDetailsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsDetailsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDetailsOpen]);

  const formattedCount = storedCount.toLocaleString("ar-EG");

  return (
    <div
      ref={barRef}
      role="status"
      aria-live="polite"
      className={`relative w-full rounded-2xl border transition-colors ${
        syncError && storedCount === 0
          ? "border-rose-500/40 bg-rose-500/10 text-text"
          : isOnline
            ? "border-border bg-surface/95 text-text"
            : "border-amber-500/40 bg-amber-500/12 text-amber-900 dark:text-amber-200"
      } shadow-2xs backdrop-blur-xs px-2.5 py-1 md:px-3.5 md:py-2.5 ${className}`}
    >
      {/* MOBILE COMPACT VIEW (< md) */}
      <div className="flex md:hidden items-center justify-between gap-2 min-h-[30px]">
        <button
          type="button"
          onClick={() => setIsDetailsOpen((prev) => !prev)}
          aria-expanded={isDetailsOpen}
          aria-label="عرض تفاصيل قاعدة البيانات والإصدار"
          className="flex-1 min-w-0 flex items-center gap-1.5 py-1 text-right text-xs font-bold touch-manipulation"
        >
          <span
            className={`inline-flex rounded-full h-2 w-2 shrink-0 ${
              isOnline ? "bg-accent" : "bg-amber-500"
            }`}
          />
          <span
            className={
              isOnline
                ? "text-accent-ink shrink-0"
                : "text-amber-700 dark:text-amber-300 shrink-0"
            }
          >
            {isOnline ? "متصل" : "بدون إنترنت"}
          </span>

          {isSyncing ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-accent-ink truncate">
              <Loader2 className="w-3 h-3 animate-spin shrink-0" />
              <span className="truncate">
                {syncProgress?.percent
                  ? `تحديث (${syncProgress.percent}%)`
                  : "جاري المزامنة..."}
              </span>
            </span>
          ) : (
            <span className="text-[11px] font-medium text-text-muted truncate">
              • {formattedCount} صنف محلي
            </span>
          )}

          <ChevronDown
            className={`w-3.5 h-3.5 text-text-muted shrink-0 transition-transform duration-150 ${
              isDetailsOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {!isSyncing && isOnline && (
          <button
            type="button"
            onClick={() => triggerSync(true)}
            className="inline-flex items-center justify-center gap-1 min-h-[30px] px-2.5 py-1 rounded-xl border border-border bg-muted hover:bg-muted/80 text-text hover:text-accent-ink text-[11px] font-bold transition-all active:scale-95 shrink-0 touch-manipulation"
            title="تحديث الأسعار الآن"
          >
            <RefreshCw className="w-3 h-3 text-accent-ink" />
            <span>تحديث الأسعار</span>
          </button>
        )}
      </div>

      {/* Mobile Expandable Details Popover */}
      {isDetailsOpen && (
        <div className="md:hidden absolute top-full inset-x-0 mt-1.5 z-40 rounded-2xl border border-border bg-surface-elevated p-3.5 shadow-xl space-y-2.5 text-xs text-text animate-in fade-in slide-in-from-top-1 duration-150">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-border/70">
            <div className="flex items-center gap-1.5 font-bold text-text">
              {isOnline ? (
                <Wifi className="w-4 h-4 text-accent-ink" />
              ) : (
                <WifiOff className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              )}
              <span>
                {isOnline
                  ? "متصل وجاهز لتحديث الدليل"
                  : "وضع أوفلاين (يعمل من جهازك)"}
              </span>
            </div>
            {catalogVersion && (
              <span
                className="px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold bg-muted text-text-muted border border-border/60"
                dir="ltr"
              >
                {catalogVersion}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-xl bg-muted/70 p-2 border border-border/60">
              <span className="text-text-muted block">الأصناف المحفوظة</span>
              <span className="font-bold text-text">{formattedCount} صنف</span>
              {manifest && (
                <span className="text-[10px] text-text-muted block mt-0.5">
                  {manifest.drugsCount.toLocaleString("ar-EG")} دواء •{" "}
                  {manifest.cosmeticsCount.toLocaleString("ar-EG")} عناية
                </span>
              )}
            </div>

            <div className="rounded-xl bg-muted/70 p-2 border border-border/60">
              <span className="text-text-muted block">آخر تحديث</span>
              <span
                className="font-bold text-text"
                title={
                  lastSyncedAt ? formatExactDateTimeArabic(lastSyncedAt) : undefined
                }
              >
                {storedCount > 0 && lastSyncedAt
                  ? formatRelativeTimeArabic(lastSyncedAt)
                  : "قيد التهيئة"}
              </span>
              {manifest?.updatedAt && (
                <span className="text-[10px] text-text-muted block mt-0.5">
                  بيانات: {manifest.updatedAt}
                </span>
              )}
            </div>
          </div>

          {isOnline && !isSyncing && (
            <button
              type="button"
              onClick={() => {
                setIsDetailsOpen(false);
                triggerSync(true);
              }}
              className="w-full min-h-[40px] rounded-xl bg-accent text-accent-foreground text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-2xs active:scale-95 transition-all touch-manipulation"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>تحديث الأسعار الآن</span>
            </button>
          )}
        </div>
      )}

      {/* DESKTOP VIEW (md+) */}
      <div className="hidden md:flex md:flex-row md:items-center md:justify-between gap-2">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold shrink-0 border ${
              isOnline
                ? "bg-accent/15 text-accent-ink border-accent/30"
                : "bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/30"
            }`}
          >
            {isOnline ? (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-soft opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-accent" />
                </span>
                <Wifi className="w-3.5 h-3.5 text-accent-ink" />
                <span>متصل</span>
              </>
            ) : (
              <>
                <span className="inline-flex rounded-full h-2 w-2 bg-amber-500" />
                <WifiOff className="w-3.5 h-3.5" />
                <span>بدون إنترنت (الوضع المحلي)</span>
              </>
            )}
          </div>

          {storedCount > 0 && (
            <div
              className="inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-semibold bg-muted text-text border border-border/80"
              title="عدد الأصناف المحفوظة محلياً في IndexedDB"
            >
              <Database className="w-3 h-3 text-accent-ink" />
              <span>{formattedCount} صنف محلي</span>
            </div>
          )}

          {catalogVersion && (
            <span
              className="inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold bg-muted text-text-muted border border-border/70"
              dir="ltr"
              title="إصدار دليل الأسعار"
            >
              v{catalogVersion}
            </span>
          )}

          {!isSyncing && storedCount > 0 && lastSyncedAt && (
            <span
              className="text-[11px] text-text-muted font-medium"
              title={formatExactDateTimeArabic(lastSyncedAt)}
            >
              آخر تحديث: {formatRelativeTimeArabic(lastSyncedAt)}
            </span>
          )}

          {!isSyncing && storedCount === 0 && (
            <span className="text-[11px] text-amber-700 dark:text-amber-300 font-bold flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              <span>
                {syncError
                  ? syncError
                  : "الدليل المحلي غير محمّل بعد"}
              </span>
            </span>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 shrink-0">
          {isSyncing ? (
            <div className="flex items-center gap-2 text-xs font-bold text-accent-ink py-1">
              <Loader2 className="w-4 h-4 animate-spin text-accent" />
              <span>{syncProgress?.message || "جاري التحديث..."}</span>
            </div>
          ) : (
            isOnline && (
              <button
                type="button"
                onClick={() => triggerSync(true)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border border-border bg-surface-elevated hover:bg-muted text-text hover:text-accent-ink text-xs font-bold transition-all active:scale-95 shadow-2xs touch-manipulation"
                title="التحقق من وجود تحديثات جديدة للأسعار"
              >
                <RefreshCw className="w-3.5 h-3.5 text-accent-ink" />
                <span>تحديث الأسعار</span>
              </button>
            )
          )}
        </div>
      </div>

      {/* Progress Bar during Sync */}
      {isSyncing && syncProgress && (
        <div className="mt-1.5 pt-1.5 border-t border-border/60 space-y-1">
          <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all duration-200"
              style={{ width: `${Math.max(8, syncProgress.percent || 15)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-text-muted">
            <span>{syncProgress.message}</span>
            <span className="tnum font-bold">{syncProgress.percent}%</span>
          </div>
        </div>
      )}
    </div>
  );
}
