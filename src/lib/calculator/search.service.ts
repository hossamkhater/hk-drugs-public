import { normalizeArabic } from "@/lib/utils/arabic";
import { OfflineService } from "@/lib/offline/offline.service";
import type {
  CatalogItem,
  GroupCount,
  SearchQueryResult,
  SearchSortMode,
  SimilarsAlternativesResult,
  TypeFilter,
} from "@/types/catalog";

export interface SearchCatalogParams {
  query: string;
  typeFilter: TypeFilter;
  groupFilter: string;
  sortBy: SearchSortMode;
  limit?: number;
}

function tokenizeQuery(rawQuery: string): string[] {
  const normalized = normalizeArabic(rawQuery);
  if (!normalized) return [];
  return normalized
    .split(/[\s+&/,]+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

function matchesAllTokens(item: CatalogItem, tokens: string[]): boolean {
  const idLower = item.i.toLowerCase();

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const matched =
      item.normAr.includes(token) ||
      item.normEn.includes(token) ||
      item.normAi.includes(token) ||
      item.normCo.includes(token) ||
      idLower === token;

    if (!matched) {
      return false;
    }
  }

  return true;
}

function computeRelevanceScore(
  item: CatalogItem,
  normQuery: string,
  tokens: string[]
): number {
  const idLower = item.i.toLowerCase();

  if (
    item.normAr === normQuery ||
    item.normEn === normQuery ||
    idLower === normQuery
  ) {
    return 1;
  }

  if (item.normAr.startsWith(normQuery) || item.normEn.startsWith(normQuery)) {
    return 2;
  }

  if (
    item.normAi &&
    (item.normAi === normQuery || item.normAi.startsWith(normQuery))
  ) {
    return 3;
  }

  let allInAr = true;
  let allInEn = true;
  let allInAi = Boolean(item.normAi);

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (!item.normAr.includes(t)) allInAr = false;
    if (!item.normEn.includes(t)) allInEn = false;
    if (!item.normAi.includes(t)) allInAi = false;
  }

  if (allInAr || allInEn) return 4;
  if (allInAi) return 5;
  return 6;
}

function sortGroupMap(groupMap: Map<string, number>): GroupCount[] {
  return Array.from(groupMap.entries())
    .map(([group, count]) => ({ group, count }))
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.group.localeCompare(b.group, "ar");
    });
}

function sortItems(
  items: CatalogItem[],
  sortBy: SearchSortMode,
  hasQuery: boolean,
  normQuery: string,
  tokens: string[]
): CatalogItem[] {
  if (sortBy === "price_asc") {
    return [...items].sort((a, b) => {
      if (a.p !== b.p) return a.p - b.p;
      return a.na.localeCompare(b.na, "ar");
    });
  }

  if (sortBy === "price_desc") {
    return [...items].sort((a, b) => {
      if (b.p !== a.p) return b.p - a.p;
      return a.na.localeCompare(b.na, "ar");
    });
  }

  if (sortBy === "name_asc") {
    return [...items].sort((a, b) => a.na.localeCompare(b.na, "ar"));
  }

  if (!hasQuery) {
    return items;
  }

  const scored = items.map((item) => ({
    item,
    score: computeRelevanceScore(item, normQuery, tokens),
    nameLen: (item.na || item.ne || "").length,
  }));

  scored.sort((a, b) => {
    if (a.score !== b.score) return a.score - b.score;
    if (a.nameLen !== b.nameLen) return a.nameLen - b.nameLen;
    return a.item.na.localeCompare(b.item.na, "ar");
  });

  return scored.map((entry) => entry.item);
}

export const SearchService = {
  async searchCatalog(params: SearchCatalogParams): Promise<SearchQueryResult> {
    const indexes = await OfflineService.ensureCatalogLoaded();
    const {
      query,
      typeFilter,
      groupFilter,
      sortBy,
      limit = 40,
    } = params;

    const trimmed = query.trim();
    const isExactIdLookup = /^[dc]\d+$/i.test(trimmed);
    const hasQuery = trimmed.length >= 2 || isExactIdLookup;

    const normQuery = normalizeArabic(trimmed);
    const tokens = hasQuery ? tokenizeQuery(trimmed) : [];

    // Fast path when no search query is entered
    if (!hasQuery) {
      const typeCounts = indexes.defaultTypeCounts;
      const groupCounts =
        typeFilter === 0
          ? indexes.defaultGroupsDrugs
          : typeFilter === 1
            ? indexes.defaultGroupsCosmetics
            : indexes.defaultGroupsAll;

      let filtered = indexes.items;
      if (typeFilter !== "all" || groupFilter !== "all") {
        filtered = indexes.items.filter((item) => {
          if (typeFilter !== "all" && item.t !== typeFilter) return false;
          if (groupFilter !== "all" && item.g !== groupFilter) return false;
          return true;
        });
      }

      const sorted = sortItems(filtered, sortBy, false, "", []);
      return {
        items: sorted.slice(0, limit),
        totalMatches: sorted.length,
        typeCounts,
        groupCounts,
      };
    }

    // Search path across all catalog items
    const queryMatches: CatalogItem[] = [];
    let drugsCount = 0;
    let cosmeticsCount = 0;

    for (let i = 0; i < indexes.items.length; i++) {
      const item = indexes.items[i];
      if (matchesAllTokens(item, tokens)) {
        queryMatches.push(item);
        if (item.t === 0) drugsCount++;
        else cosmeticsCount++;
      }
    }

    const typeFiltered: CatalogItem[] = [];
    const groupMap = new Map<string, number>();

    for (let i = 0; i < queryMatches.length; i++) {
      const item = queryMatches[i];
      if (typeFilter !== "all" && item.t !== typeFilter) continue;
      typeFiltered.push(item);
      groupMap.set(item.g, (groupMap.get(item.g) || 0) + 1);
    }

    const groupFiltered =
      groupFilter === "all"
        ? typeFiltered
        : typeFiltered.filter((item) => item.g === groupFilter);

    const sorted = sortItems(groupFiltered, sortBy, true, normQuery, tokens);

    return {
      items: sorted.slice(0, limit),
      totalMatches: sorted.length,
      typeCounts: {
        all: queryMatches.length,
        drugs: drugsCount,
        cosmetics: cosmeticsCount,
      },
      groupCounts: sortGroupMap(groupMap),
    };
  },

  /**
   * O(1) Similars and Alternatives badge counts for medicine cards.
   */
  getCardComparisonCounts(item: CatalogItem): {
    similarsCount: number;
    alternativesCount: number;
  } {
    if (item.t !== 0 || !item.canonAi) {
      return { similarsCount: 0, alternativesCount: 0 };
    }

    const indexes = OfflineService.getCachedIndexes();
    if (!indexes) {
      return { similarsCount: 0, alternativesCount: 0 };
    }

    const sameCanonTotal = indexes.canonAiDrugCounts.get(item.canonAi) || 0;
    const similarsCount = Math.max(0, sameCanonTotal - 1);

    const groupTotalWithAi = indexes.groupWithAiDrugCounts.get(item.g) || 0;
    const sameGroupSameCanon =
      indexes.groupCanonAiDrugCounts.get(`${item.g}\0${item.canonAi}`) || 0;
    const alternativesCount = Math.max(0, groupTotalWithAi - sameGroupSameCanon);

    return { similarsCount, alternativesCount };
  },

  /**
   * Computes Similars (مثائل) & Alternatives (بدائل) for a medicine item.
   * - Similars: same `canonAi`, excluding current `i`, sorted lowest -> highest `p`.
   * - Alternatives: medicines (`t === 0`) in same `g` with different `canonAi`,
   *   excluding current `i`, prioritizing matching dosage form `f`, then lowest -> highest `p`.
   */
  async getSimilarsAndAlternatives(
    item: CatalogItem
  ): Promise<SimilarsAlternativesResult> {
    if (item.t !== 0 || !item.canonAi) {
      return { similars: [], alternatives: [] };
    }

    const [sameAiCandidates, sameGroupCandidates] = await Promise.all([
      OfflineService.findSimilarsByCanonAi(item.canonAi),
      OfflineService.findMedicinesByGroup(item.g),
    ]);

    const similars = sameAiCandidates
      .filter((candidate) => candidate.i !== item.i)
      .sort((a, b) => {
        if (a.p !== b.p) return a.p - b.p;
        return a.na.localeCompare(b.na, "ar");
      });

    const targetNormForm = item.normForm;
    const alternatives = sameGroupCandidates
      .filter(
        (candidate) =>
          candidate.i !== item.i &&
          candidate.canonAi !== "" &&
          candidate.canonAi !== item.canonAi
      )
      .sort((a, b) => {
        if (targetNormForm) {
          const aMatch = a.normForm === targetNormForm ? 0 : 1;
          const bMatch = b.normForm === targetNormForm ? 0 : 1;
          if (aMatch !== bMatch) return aMatch - bMatch;
        }
        if (a.p !== b.p) return a.p - b.p;
        return a.na.localeCompare(b.na, "ar");
      });

    return { similars, alternatives };
  },
};
