"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  ArrowUpDown,
  X,
} from "lucide-react";
import { PageWrapper } from "@/components/layout";
import {
  SearchBar,
  CategoryFilters,
  GroupFilterBar,
  CatalogItemCard,
  SimilarsAlternativesModal,
  RecentSearches,
  recordRecentSearch,
  EmptyState,
  SearchSkeleton,
  MedicalDisclaimer,
} from "@/components/calculator";
import { CartSummaryBar, CartDrawer } from "@/components/cart";
import { SyncStatusBar } from "@/components/offline";
import { InstallPwaBanner } from "@/components/pwa";
import { useCart } from "@/hooks/useCart";
import { useOfflineSync } from "@/hooks/useOfflineSync";
import { useCatalogSearchQuery } from "@/hooks/useCalculatorSearch";
import type {
  CatalogItem,
  SearchSortMode,
  TypeFilter,
} from "@/types/catalog";

const PAGE_BATCH_SIZE = 40;

export default function PublicCatalogHomePage() {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [groupFilter, setGroupFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SearchSortMode>("relevance");
  const [visibleLimit, setVisibleLimit] = useState<number>(PAGE_BATCH_SIZE);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const [comparisonTarget, setComparisonTarget] = useState<{
    item: CatalogItem;
    tab: "similars" | "alternatives";
  } | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const touchStartYRef = useRef<number | null>(null);
  const didScrollDismissKeyboardRef = useRef(false);

  const syncState = useOfflineSync();
  const { addItem } = useCart();

  const trimmedQuery = query.trim();
  const isSearchActive =
    trimmedQuery.length >= 2 || /^[dc]\d+$/i.test(trimmedQuery);
  const isMobileFocusMode = isSearchFocused || trimmedQuery.length > 0;

  // Reset pagination whenever filters or query change
  useEffect(() => {
    setVisibleLimit(PAGE_BATCH_SIZE);
  }, [trimmedQuery, typeFilter, groupFilter, sortBy]);

  // Reset group filter if selected group has no items in the newly chosen type filter
  const handleSelectType = (nextType: TypeFilter) => {
    setTypeFilter(nextType);
    if (nextType === 1) {
      setGroupFilter("all");
    }
  };

  const {
    data: searchData,
    isLoading: isSearchLoading,
    isError: isSearchError,
    error: searchError,
    refetch: refetchSearch,
  } = useCatalogSearchQuery({
    query: trimmedQuery,
    typeFilter,
    groupFilter,
    sortBy,
    limit: visibleLimit,
    enabled: syncState.storedCount > 0,
  });

  // Record successful searches into local recent search history
  useEffect(() => {
    if (
      isSearchActive &&
      searchData &&
      searchData.totalMatches > 0
    ) {
      recordRecentSearch(trimmedQuery);
    }
  }, [isSearchActive, searchData, trimmedQuery]);

  // Ensure groupFilter stays valid relative to current groupCounts
  useEffect(() => {
    if (
      groupFilter !== "all" &&
      searchData &&
      searchData.groupCounts.length > 0 &&
      !searchData.groupCounts.some((g) => g.group === groupFilter)
    ) {
      setGroupFilter("all");
    }
  }, [groupFilter, searchData]);

  const handleSelectRecentSearch = (selectedQuery: string) => {
    setQuery(selectedQuery);
    searchInputRef.current?.focus();
  };

  const handleFocusSearch = () => {
    setQuery("");
    searchInputRef.current?.focus();
  };

  const handleSelectGroupFromCard = (group: string) => {
    setGroupFilter(group);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleResultsTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      touchStartYRef.current = e.touches[0].clientY;
      didScrollDismissKeyboardRef.current = false;
    }
  };

  const handleResultsTouchMove = (e: React.TouchEvent) => {
    if (
      touchStartYRef.current === null ||
      didScrollDismissKeyboardRef.current ||
      e.touches.length !== 1
    ) {
      return;
    }

    const deltaY = Math.abs(e.touches[0].clientY - touchStartYRef.current);
    if (deltaY > 20) {
      didScrollDismissKeyboardRef.current = true;
      if (
        typeof document !== "undefined" &&
        document.activeElement === searchInputRef.current
      ) {
        searchInputRef.current?.blur();
      }
    }
  };

  const handleResultsTouchEnd = () => {
    touchStartYRef.current = null;
    didScrollDismissKeyboardRef.current = false;
  };

  const items = searchData?.items || [];
  const totalMatches = searchData?.totalMatches || 0;
  const hasMoreItems = totalMatches > items.length;

  return (
    <PageWrapper
      showHeader={true}
      collapseHeaderOnMobile={isMobileFocusMode}
      className={isMobileFocusMode ? "pt-0 pb-4 md:py-6" : undefined}
      headerTitle="دليل أسعار الأدوية والعناية"
      headerSubtitle="دليل مصر العام • يعمل بدون إنترنت"
      headerActions={
        <Link
          href="/privacy"
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-elevated px-3 py-1.5 text-xs font-bold text-text hover:border-accent hover:text-accent-ink transition-colors shadow-2xs"
          title="سياسة الخصوصية والعمل دون إنترنت"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-accent-ink" />
          <span>الخصوصية</span>
        </Link>
      }
    >
      <div
        className={`pb-28 sm:pb-32 ${
          isMobileFocusMode
            ? "space-y-1.5 md:space-y-3.5"
            : "space-y-2.5 md:space-y-3.5"
        }`}
      >
        {/* Collapsible Mobile Top Info (Install Banner + SyncStatusBar) */}
        <div
          className={`relative grid transition-[grid-template-rows,opacity,transform] duration-200 ease-out ${
            isMobileFocusMode
              ? "z-10 grid-rows-[0fr] opacity-0 -translate-y-1 pointer-events-none overflow-hidden md:z-40 md:grid-rows-[1fr] md:opacity-100 md:translate-y-0 md:pointer-events-auto md:overflow-visible"
              : "z-40 grid-rows-[1fr] opacity-100 translate-y-0 overflow-visible"
          }`}
        >
          <div
            className={`min-h-0 space-y-2.5 ${
              isMobileFocusMode
                ? "overflow-hidden md:overflow-visible"
                : "overflow-visible"
            }`}
          >
            <InstallPwaBanner />
            <SyncStatusBar syncState={syncState} />
          </div>
        </div>

        {/* Sticky Search & Filters Bar */}
        <div
          className={`sticky z-30 -mx-4 px-4 bg-background/95 backdrop-blur-md border-b border-border/80 transition-all duration-200 ${
            isMobileFocusMode
              ? "top-0 pt-[max(0.375rem,env(safe-area-inset-top))] pb-2 space-y-1.5 md:top-16 md:pt-2.5 md:pb-2.5 md:space-y-2"
              : "top-[calc(4rem+env(safe-area-inset-top,0px))] md:top-16 py-2.5 space-y-2"
          }`}
        >
          <SearchBar
            value={query}
            onChange={setQuery}
            onSubmit={() => {
              if (trimmedQuery.length >= 2) {
                recordRecentSearch(trimmedQuery);
              }
            }}
            onFocusChange={setIsSearchFocused}
            compactOnMobile={isMobileFocusMode}
            isLoading={isSearchLoading && syncState.storedCount > 0}
            onClear={() => setQuery("")}
            inputRef={searchInputRef}
          />

          <CategoryFilters
            selectedType={typeFilter}
            onSelectType={handleSelectType}
            counts={searchData?.typeCounts}
            compact={isMobileFocusMode}
          />

          {searchData && searchData.groupCounts.length > 0 && (
            <GroupFilterBar
              groups={searchData.groupCounts}
              selectedGroup={groupFilter}
              onSelectGroup={setGroupFilter}
              totalCount={
                typeFilter === 0
                  ? searchData.typeCounts.drugs
                  : typeFilter === 1
                    ? searchData.typeCounts.cosmetics
                    : searchData.typeCounts.all
              }
            />
          )}
        </div>

        {/* Scrollable Results & Discovery Area */}
        <div
          onTouchStart={handleResultsTouchStart}
          onTouchMove={handleResultsTouchMove}
          onTouchEnd={handleResultsTouchEnd}
          onTouchCancel={handleResultsTouchEnd}
          className="space-y-3"
        >
          {/* Recent Searches (Shown when idle) */}
          {!isSearchActive && syncState.storedCount > 0 && (
            <RecentSearches onSelectSearch={handleSelectRecentSearch} />
          )}

          {/* Single character typing helper */}
          {trimmedQuery.length === 1 && !/^[dc]\d+$/i.test(trimmedQuery) && (
            <div className="rounded-xl border border-border bg-surface px-3 py-2 text-xs text-text-muted">
              اكتب حرفين على الأقل لتصفية النتائج بالبحث الفوري...
            </div>
          )}

          {/* Initial Catalog Loading or Offline Empty State */}
          {syncState.storedCount === 0 ? (
            syncState.isInitializing || syncState.isSyncing ? (
              <div className="space-y-3">
                <EmptyState type="loading-catalog" />
                <SearchSkeleton count={3} />
              </div>
            ) : (
              <EmptyState
                type="offline-empty"
                onRetrySync={() => syncState.triggerSync(true)}
              />
            )
          ) : (
            <>
              {/* Search Error */}
              {isSearchError && (
                <div
                  role="alert"
                  className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs sm:text-sm text-danger flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-danger shrink-0" />
                    <span>
                      {searchError?.message || "تعذر إتمام البحث المحلي."}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => refetchSearch()}
                    className="inline-flex items-center gap-1 font-bold text-danger underline hover:no-underline shrink-0"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>إعادة المحاولة</span>
                  </button>
                </div>
              )}

              {/* Skeleton while loading first query */}
              {isSearchLoading && !searchData && <SearchSkeleton count={5} />}

              {/* Results Header Bar: Total Count + Active Filter Chip + Sort Order */}
              {searchData && !isSearchError && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-1 py-0.5">
                  <div className="flex items-center gap-2 flex-wrap text-xs">
                    <span className="font-extrabold text-accent-ink tnum">
                      {isSearchActive
                        ? `تم العثور على ${totalMatches.toLocaleString("ar-EG")} صنف`
                        : `إجمالي الأصناف: ${totalMatches.toLocaleString("ar-EG")}`}
                    </span>

                    {groupFilter !== "all" && (
                      <button
                        type="button"
                        onClick={() => setGroupFilter("all")}
                        className="inline-flex items-center gap-1 rounded-lg bg-accent/15 border border-accent/30 px-2 py-0.5 text-[11px] font-bold text-accent-ink hover:bg-accent/25 transition-colors"
                        title="إزالة تصفية التصنيف"
                      >
                        <span>{groupFilter}</span>
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <ArrowUpDown className="w-3.5 h-3.5 text-text-muted" />
                    <select
                      aria-label="ترتيب النتائج"
                      value={sortBy}
                      onChange={(e) =>
                        setSortBy(e.target.value as SearchSortMode)
                      }
                      className="h-8 rounded-xl border border-border bg-surface-elevated px-2.5 text-[11px] font-bold text-text focus:border-accent focus:outline-none"
                    >
                      <option value="relevance">
                        {isSearchActive ? "الأكثر تطابقاً" : "الترتيب الافتراضي"}
                      </option>
                      <option value="price_asc">الأقل سعراً</option>
                      <option value="price_desc">الأعلى سعراً</option>
                      <option value="name_asc">الاسم (أ - ي)</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Empty Search Results */}
              {!isSearchLoading && !isSearchError && searchData && items.length === 0 && (
                <EmptyState type="no-results" query={query} />
              )}

              {/* Catalog Items List */}
              {items.length > 0 && (
                <div className="space-y-2.5">
                  {items.map((item) => (
                    <CatalogItemCard
                      key={item.i}
                      item={item}
                      onAddToCart={addItem}
                      onSelectGroup={handleSelectGroupFromCard}
                      onOpenComparison={(selectedItem, tab) =>
                        setComparisonTarget({ item: selectedItem, tab })
                      }
                    />
                  ))}

                  {hasMoreItems && (
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleLimit((prev) => prev + PAGE_BATCH_SIZE)
                      }
                      className="w-full min-h-[46px] rounded-2xl border border-border bg-surface hover:bg-muted text-xs sm:text-sm font-extrabold text-accent-ink shadow-2xs active:scale-[0.99] transition-all"
                    >
                      عرض المزيد ({(totalMatches - items.length).toLocaleString("ar-EG")} صنف متبقي)
                    </button>
                  )}
                </div>
              )}
            </>
          )}

          {/* Medical & Pricing Disclaimer + Privacy Link */}
          <MedicalDisclaimer className="mt-4" />
        </div>
      </div>

      {/* Persistent Bottom Calculator Bar & Drawer */}
      <CartSummaryBar isHiddenOnMobile={isSearchFocused} />
      <CartDrawer onFocusSearch={handleFocusSearch} />

      {/* Similars & Alternatives Modal */}
      <SimilarsAlternativesModal
        item={comparisonTarget?.item ?? null}
        initialTab={comparisonTarget?.tab ?? "similars"}
        onClose={() => setComparisonTarget(null)}
        onAddToCart={addItem}
      />
    </PageWrapper>
  );
}
