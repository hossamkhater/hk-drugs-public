import Dexie, { type Table } from "dexie";
import type { CatalogItem, CatalogManifest } from "@/types/catalog";

export const HK_PUBLIC_DB_NAME = "hk-drugs-public-db";

export const HK_PUBLIC_STORAGE_KEYS = {
  manifestVersion: "hk_public_manifest_version",
  lastSyncedAt: "hk_public_last_sync",
  recentSearches: "hk_public_recent_searches",
  theme: "hk_public_theme",
  pwaInstallDismissed: "hk_public_pwa_install_dismissed",
  cart: "hk_public_cart_v1",
} as const;

export type CatalogMetaValue =
  | string
  | number
  | boolean
  | null
  | CatalogManifest;

export interface CatalogMetaRecord {
  key: string;
  value: CatalogMetaValue;
  updatedAt?: string;
}

/**
 * Dedicated Offline Dexie Database for HK Public Drug & Cosmetics Catalog
 *
 * Indexes:
 * - i: primary key (e.g. "D1", "C1990")
 * - t: item type (0 = medicine, 1 = cosmetics/personal care)
 * - g: category / therapeutic group
 * - canonAi: canonical active ingredient for Similars lookup
 * - normAr: normalized Arabic name
 * - normEn: normalized English name
 * - p: official pack price in EGP
 */
export class PublicCatalogDatabase extends Dexie {
  items!: Table<CatalogItem, string>;
  meta!: Table<CatalogMetaRecord, string>;

  constructor() {
    super(HK_PUBLIC_DB_NAME);

    this.version(1).stores({
      items: "i, t, g, canonAi, normAr, normEn, p",
      meta: "key",
    });
  }
}

let dbInstance: PublicCatalogDatabase | null = null;

export function getOfflineDB(): PublicCatalogDatabase {
  if (typeof window === "undefined") {
    throw new Error("IndexedDB cannot be accessed during server-side rendering");
  }

  if (!dbInstance) {
    dbInstance = new PublicCatalogDatabase();
  }

  return dbInstance;
}

export async function resetOfflineDB(): Promise<PublicCatalogDatabase> {
  if (typeof window === "undefined") {
    throw new Error("IndexedDB cannot be accessed during server-side rendering");
  }

  try {
    if (dbInstance) {
      dbInstance.close();
      dbInstance = null;
    }
    await Dexie.delete(HK_PUBLIC_DB_NAME);
  } catch (err) {
    console.error("[PublicCatalogDB] Error deleting database:", err);
  }

  dbInstance = new PublicCatalogDatabase();
  await dbInstance.open();
  return dbInstance;
}
