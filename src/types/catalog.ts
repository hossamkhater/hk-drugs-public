export type ItemType = 0 | 1; // 0 = medicine, 1 = cosmetics/personal care

export type TypeFilter = "all" | ItemType;

export interface RawCatalogItem {
  i: string;
  na: string;
  ne?: string;
  p: number;
  u: number;
  un: string;
  t: ItemType;
  g: string;
  a?: string;
  f?: string;
  c?: string;
}

export interface CatalogItem extends RawCatalogItem {
  normAr: string;
  normEn: string;
  normAi: string;
  canonAi: string;
  normCo: string;
  normForm: string;
}

export interface CatalogManifest {
  version: string;
  updatedAt: string;
  totalCount: number;
  drugsCount: number;
  cosmeticsCount: number;
  sha256: string;
  file: string;
}

export interface GroupCount {
  group: string;
  count: number;
}

export type SearchSortMode = "relevance" | "price_asc" | "price_desc" | "name_asc";

export interface SearchQueryResult {
  items: CatalogItem[];
  totalMatches: number;
  typeCounts: {
    all: number;
    drugs: number;
    cosmetics: number;
  };
  groupCounts: GroupCount[];
}

export interface SimilarsAlternativesResult {
  similars: CatalogItem[];
  alternatives: CatalogItem[];
}
