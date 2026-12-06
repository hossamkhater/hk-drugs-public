"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { SearchService } from "@/lib/calculator/search.service";
import type {
  CatalogItem,
  SearchQueryResult,
  SearchSortMode,
  SimilarsAlternativesResult,
  TypeFilter,
} from "@/types/catalog";

export interface UseCatalogSearchParams {
  query: string;
  typeFilter: TypeFilter;
  groupFilter: string;
  sortBy: SearchSortMode;
  limit: number;
  enabled?: boolean;
}

export function useCatalogSearchQuery({
  query,
  typeFilter,
  groupFilter,
  sortBy,
  limit,
  enabled = true,
}: UseCatalogSearchParams) {
  const trimmed = query.trim();

  return useQuery<SearchQueryResult, Error>({
    queryKey: [
      "catalog-search",
      trimmed,
      typeFilter,
      groupFilter,
      sortBy,
      limit,
    ],
    queryFn: () =>
      SearchService.searchCatalog({
        query: trimmed,
        typeFilter,
        groupFilter,
        sortBy,
        limit,
      }),
    enabled,
    staleTime: 1000 * 60 * 5,
    retry: 1,
    placeholderData: keepPreviousData,
  });
}

export function useSimilarsAlternativesQuery(item: CatalogItem | null) {
  return useQuery<SimilarsAlternativesResult, Error>({
    queryKey: ["similars-alternatives", item?.i ?? null],
    queryFn: () => {
      if (!item) {
        return Promise.resolve({ similars: [], alternatives: [] });
      }
      return SearchService.getSimilarsAndAlternatives(item);
    },
    enabled: Boolean(item && item.t === 0 && item.canonAi),
    staleTime: 1000 * 60 * 10,
    retry: 1,
  });
}
