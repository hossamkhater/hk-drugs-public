import {
  canonicalizeActiveIngredient,
  normalizeArabic,
  normalizeEnglish,
} from "@/lib/utils/arabic";
import { roundCurrency } from "@/lib/utils/format";
import {
  getOfflineDB,
  HK_PUBLIC_STORAGE_KEYS,
  resetOfflineDB,
} from "./db";
import type {
  CatalogItem,
  CatalogManifest,
  GroupCount,
  RawCatalogItem,
} from "@/types/catalog";

const MANIFEST_URL = "/data/manifest.json";
const NORMALIZATION_CHUNK_SIZE = 2500;

export type SyncPhase =
  | "idle"
  | "checking"
  | "downloading"
  | "normalizing"
  | "saving"
  | "completed"
  | "error";

export interface SyncProgress {
  phase: SyncPhase;
  loaded: number;
  total: number;
  percent: number;
  message: string;
  version?: string | null;
  lastSyncedAt?: string | null;
}

export type SyncProgressCallback = (progress: SyncProgress) => void;

export interface SyncResult {
  status: "updated" | "up-to-date" | "offline-ready" | "offline-empty";
  count: number;
  version: string | null;
  manifest: CatalogManifest | null;
  updated: boolean;
}

interface CatalogIndexes {
  items: CatalogItem[];
  canonAiDrugCounts: Map<string, number>;
  groupWithAiDrugCounts: Map<string, number>;
  groupCanonAiDrugCounts: Map<string, number>;
  defaultTypeCounts: { all: number; drugs: number; cosmetics: number };
  defaultGroupsAll: GroupCount[];
  defaultGroupsDrugs: GroupCount[];
  defaultGroupsCosmetics: GroupCount[];
}

let cachedIndexes: CatalogIndexes | null = null;
let loadFromDexiePromise: Promise<CatalogIndexes> | null = null;
let inFlightSyncPromise: Promise<SyncResult> | null = null;

const yieldToMainThread = () =>
  new Promise<void>((resolve) => setTimeout(resolve, 0));

function sortGroupCounts(map: Map<string, number>): GroupCount[] {
  return Array.from(map.entries())
    .map(([group, count]) => ({ group, count }))
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.group.localeCompare(b.group, "ar");
    });
}

function buildCatalogIndexes(items: CatalogItem[]): CatalogIndexes {
  const canonAiDrugCounts = new Map<string, number>();
  const groupWithAiDrugCounts = new Map<string, number>();
  const groupCanonAiDrugCounts = new Map<string, number>();
  const groupsAllMap = new Map<string, number>();
  const groupsDrugsMap = new Map<string, number>();
  const groupsCosmMap = new Map<string, number>();

  let drugs = 0;
  let cosmetics = 0;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    groupsAllMap.set(item.g, (groupsAllMap.get(item.g) || 0) + 1);

    if (item.t === 0) {
      drugs++;
      groupsDrugsMap.set(item.g, (groupsDrugsMap.get(item.g) || 0) + 1);

      if (item.canonAi) {
        canonAiDrugCounts.set(
          item.canonAi,
          (canonAiDrugCounts.get(item.canonAi) || 0) + 1
        );
        groupWithAiDrugCounts.set(
          item.g,
          (groupWithAiDrugCounts.get(item.g) || 0) + 1
        );
        const compositeKey = `${item.g}\0${item.canonAi}`;
        groupCanonAiDrugCounts.set(
          compositeKey,
          (groupCanonAiDrugCounts.get(compositeKey) || 0) + 1
        );
      }
    } else {
      cosmetics++;
      groupsCosmMap.set(item.g, (groupsCosmMap.get(item.g) || 0) + 1);
    }
  }

  return {
    items,
    canonAiDrugCounts,
    groupWithAiDrugCounts,
    groupCanonAiDrugCounts,
    defaultTypeCounts: {
      all: items.length,
      drugs,
      cosmetics,
    },
    defaultGroupsAll: sortGroupCounts(groupsAllMap),
    defaultGroupsDrugs: sortGroupCounts(groupsDrugsMap),
    defaultGroupsCosmetics: sortGroupCounts(groupsCosmMap),
  };
}

function normalizeRawItem(raw: RawCatalogItem): CatalogItem | null {
  if (!raw || typeof raw !== "object") return null;

  const id = typeof raw.i === "string" ? raw.i.trim() : "";
  const na = typeof raw.na === "string" ? raw.na.trim() : "";
  const ne = typeof raw.ne === "string" ? raw.ne.trim() : "";
  const price = roundCurrency(raw.p);

  if (!id || (!na && !ne) || !(price > 0)) {
    return null;
  }

  const units =
    typeof raw.u === "number" && Number.isFinite(raw.u) && raw.u >= 1
      ? Math.round(raw.u)
      : 1;
  const itemType = raw.t === 1 ? 1 : 0;
  const unitName =
    typeof raw.un === "string" && raw.un.trim()
      ? raw.un.trim()
      : units > 1
        ? "قطعة"
        : "عبوة";
  const group =
    typeof raw.g === "string" && raw.g.trim()
      ? raw.g.trim()
      : itemType === 1
        ? "العناية والتجميل"
        : "تصنيفات أخرى";

  const activeIngredient =
    typeof raw.a === "string" && raw.a.trim() ? raw.a.trim() : undefined;
  const form =
    typeof raw.f === "string" && raw.f.trim() ? raw.f.trim() : undefined;
  const company =
    typeof raw.c === "string" && raw.c.trim() ? raw.c.trim() : undefined;

  const normalizedItem: CatalogItem = {
    i: id,
    na: na || ne,
    p: price,
    u: units,
    un: unitName,
    t: itemType,
    g: group,
    normAr: normalizeArabic(na || ne),
    normEn: normalizeEnglish(ne),
    normAi: normalizeArabic(activeIngredient),
    canonAi: canonicalizeActiveIngredient(activeIngredient),
    normCo: normalizeArabic(company),
    normForm: normalizeArabic(form),
  };

  if (ne) normalizedItem.ne = ne;
  if (activeIngredient) normalizedItem.a = activeIngredient;
  if (form) normalizedItem.f = form;
  if (company) normalizedItem.c = company;

  return normalizedItem;
}

function isValidManifest(data: unknown): data is CatalogManifest {
  if (!data || typeof data !== "object") return false;
  const candidate = data as Record<string, unknown>;
  return (
    typeof candidate.version === "string" &&
    candidate.version.trim().length > 0 &&
    typeof candidate.file === "string" &&
    candidate.file.startsWith("/data/")
  );
}

function readLocalStorageString(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocalStorageString(key: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export const OfflineService = {
  async initializeDatabase(): Promise<boolean> {
    if (typeof window === "undefined") return false;

    try {
      const db = getOfflineDB();
      if (!db.isOpen()) {
        await db.open();
      }
      return true;
    } catch (err) {
      console.error("[OfflineService] Failed to open IndexedDB, resetting:", err);
      try {
        await resetOfflineDB();
        cachedIndexes = null;
        return true;
      } catch (resetErr) {
        console.error("[OfflineService] Failed to reset IndexedDB:", resetErr);
        return false;
      }
    }
  },

  async getMeta<T = unknown>(key: string): Promise<T | null> {
    if (typeof window === "undefined") return null;
    try {
      await this.initializeDatabase();
      const db = getOfflineDB();
      const record = await db.meta.get(key);
      return (record?.value as T) ?? null;
    } catch (err) {
      console.error(`[OfflineService] Error reading meta "${key}":`, err);
      return null;
    }
  },

  async getCatalogVersion(): Promise<string | null> {
    const dexieVersion = await this.getMeta<string>("catalogVersion");
    if (dexieVersion) return dexieVersion;
    return readLocalStorageString(HK_PUBLIC_STORAGE_KEYS.manifestVersion);
  },

  async getManifest(): Promise<CatalogManifest | null> {
    return await this.getMeta<CatalogManifest>("manifest");
  },

  async getLastSync(): Promise<string | null> {
    const dexieSync = await this.getMeta<string>("lastSyncedAt");
    if (dexieSync) return dexieSync;
    return readLocalStorageString(HK_PUBLIC_STORAGE_KEYS.lastSyncedAt);
  },

  async getStoredItemsCount(): Promise<number> {
    if (cachedIndexes) return cachedIndexes.items.length;
    if (typeof window === "undefined") return 0;

    try {
      await this.initializeDatabase();
      const db = getOfflineDB();
      return await db.items.count();
    } catch {
      return 0;
    }
  },

  async ensureCatalogLoaded(): Promise<CatalogIndexes> {
    if (cachedIndexes) {
      return cachedIndexes;
    }

    if (typeof window === "undefined") {
      return buildCatalogIndexes([]);
    }

    if (loadFromDexiePromise) {
      return loadFromDexiePromise;
    }

    loadFromDexiePromise = (async () => {
      await this.initializeDatabase();
      const db = getOfflineDB();
      const items = await db.items.toArray();
      const indexes = buildCatalogIndexes(items);
      if (items.length > 0) {
        cachedIndexes = indexes;
      }
      return indexes;
    })();

    try {
      return await loadFromDexiePromise;
    } finally {
      loadFromDexiePromise = null;
    }
  },

  getCachedIndexes(): CatalogIndexes | null {
    return cachedIndexes;
  },

  async findSimilarsByCanonAi(canonAi: string): Promise<CatalogItem[]> {
    if (!canonAi) return [];
    if (cachedIndexes) {
      return cachedIndexes.items.filter(
        (item) => item.t === 0 && item.canonAi === canonAi
      );
    }

    await this.initializeDatabase();
    const db = getOfflineDB();
    const matches = await db.items.where("canonAi").equals(canonAi).toArray();
    return matches.filter((item) => item.t === 0);
  },

  async findMedicinesByGroup(group: string): Promise<CatalogItem[]> {
    if (!group) return [];
    if (cachedIndexes) {
      return cachedIndexes.items.filter(
        (item) => item.t === 0 && item.g === group
      );
    }

    await this.initializeDatabase();
    const db = getOfflineDB();
    const matches = await db.items.where("g").equals(group).toArray();
    return matches.filter((item) => item.t === 0);
  },

  /**
   * Synchronizes the offline Dexie catalog against `/data/manifest.json`.
   *
   * Flow:
   * 1. Immediately loads existing Dexie items so offline usage works right away.
   * 2. When online, fetches `/data/manifest.json` with `{ cache: 'no-store' }`.
   * 3. Compares `manifest.version` with locally stored version. If unchanged and non-empty, skips download.
   * 4. If new (or local DB empty), fetches `manifest.file`, validates non-empty array,
   *    normalizes in non-blocking chunks, and commits atomically inside one Dexie transaction.
   */
  async syncCatalog(onProgress?: SyncProgressCallback): Promise<SyncResult> {
    if (typeof window === "undefined") {
      return {
        status: "offline-empty",
        count: 0,
        version: null,
        manifest: null,
        updated: false,
      };
    }

    if (inFlightSyncPromise) {
      return inFlightSyncPromise;
    }

    inFlightSyncPromise = (async (): Promise<SyncResult> => {
      const existingIndexes = await this.ensureCatalogLoaded();
      const existingCount = existingIndexes.items.length;
      const localVersion = await this.getCatalogVersion();
      const existingManifest = await this.getManifest();
      const lastSyncedAt = await this.getLastSync();

      const isOnline =
        typeof navigator !== "undefined" ? navigator.onLine : true;

      if (!isOnline) {
        return {
          status: existingCount > 0 ? "offline-ready" : "offline-empty",
          count: existingCount,
          version: localVersion,
          manifest: existingManifest,
          updated: false,
        };
      }

      onProgress?.({
        phase: "checking",
        loaded: existingCount,
        total: existingCount,
        percent: 5,
        message: "جاري التحقق من تحديثات دليل الأسعار...",
        version: localVersion,
        lastSyncedAt,
      });

      const manifestRes = await fetch(MANIFEST_URL, { cache: "no-store" });
      if (!manifestRes.ok) {
        throw new Error(`تعذر قراءة ملف التحديثات (${manifestRes.status})`);
      }

      const manifestJson: unknown = await manifestRes.json();
      if (!isValidManifest(manifestJson)) {
        throw new Error("صيغة ملف manifest.json غير صالحة");
      }

      const manifest = manifestJson;

      // Skip heavy catalog download if version matches AND local Dexie store is populated
      if (localVersion === manifest.version && existingCount > 0) {
        writeLocalStorageString(
          HK_PUBLIC_STORAGE_KEYS.manifestVersion,
          manifest.version
        );
        const now = lastSyncedAt || new Date().toISOString();
        onProgress?.({
          phase: "completed",
          loaded: existingCount,
          total: existingCount,
          percent: 100,
          message: "دليل الأسعار محدث بأحدث إصدار",
          version: manifest.version,
          lastSyncedAt: now,
        });

        return {
          status: "up-to-date",
          count: existingCount,
          version: manifest.version,
          manifest,
          updated: false,
        };
      }

      const expectedTotal = manifest.totalCount || 35929;

      onProgress?.({
        phase: "downloading",
        loaded: 0,
        total: expectedTotal,
        percent: 15,
        message: "جاري تحميل قاعدة بيانات الأسعار الكاملة...",
        version: manifest.version,
        lastSyncedAt,
      });

      const catalogRes = await fetch(manifest.file, { cache: "no-store" });
      if (!catalogRes.ok) {
        throw new Error(`تعذر تحميل ملف الدليل (${catalogRes.status})`);
      }

      const rawPayload: unknown = await catalogRes.json();
      if (!Array.isArray(rawPayload) || rawPayload.length === 0) {
        throw new Error("ملف الدليل فارغ أو غير صالح");
      }

      const totalRaw = rawPayload.length;
      const preparedItems: CatalogItem[] = [];

      for (let start = 0; start < totalRaw; start += NORMALIZATION_CHUNK_SIZE) {
        const end = Math.min(start + NORMALIZATION_CHUNK_SIZE, totalRaw);
        for (let idx = start; idx < end; idx++) {
          const normalized = normalizeRawItem(rawPayload[idx] as RawCatalogItem);
          if (normalized) {
            preparedItems.push(normalized);
          }
        }

        const progressRatio = end / totalRaw;
        onProgress?.({
          phase: "normalizing",
          loaded: end,
          total: totalRaw,
          percent: Math.round(25 + progressRatio * 55),
          message: `جاري تجهيز فهرس البحث السريع (${end.toLocaleString("ar-EG")} / ${totalRaw.toLocaleString("ar-EG")})...`,
          version: manifest.version,
          lastSyncedAt,
        });

        await yieldToMainThread();
      }

      if (preparedItems.length === 0) {
        throw new Error("لم يتم العثور على أصناف صالحة داخل ملف الدليل");
      }

      onProgress?.({
        phase: "saving",
        loaded: preparedItems.length,
        total: preparedItems.length,
        percent: 88,
        message: "جاري حفظ البيانات للعمل بدون إنترنت...",
        version: manifest.version,
        lastSyncedAt,
      });

      const now = new Date().toISOString();
      const db = getOfflineDB();

      await db.transaction("rw", db.items, db.meta, async () => {
        await db.items.clear();
        await db.items.bulkAdd(preparedItems);
        await db.meta.put({
          key: "catalogVersion",
          value: manifest.version,
          updatedAt: now,
        });
        await db.meta.put({
          key: "manifest",
          value: manifest,
          updatedAt: now,
        });
        await db.meta.put({
          key: "lastSyncedAt",
          value: now,
          updatedAt: now,
        });
        await db.meta.put({
          key: "totalCount",
          value: preparedItems.length,
          updatedAt: now,
        });
      });

      writeLocalStorageString(
        HK_PUBLIC_STORAGE_KEYS.manifestVersion,
        manifest.version
      );
      writeLocalStorageString(HK_PUBLIC_STORAGE_KEYS.lastSyncedAt, now);

      cachedIndexes = buildCatalogIndexes(preparedItems);

      onProgress?.({
        phase: "completed",
        loaded: preparedItems.length,
        total: preparedItems.length,
        percent: 100,
        message: `تم تحميل ${preparedItems.length.toLocaleString("ar-EG")} صنف للعمل بدون إنترنت`,
        version: manifest.version,
        lastSyncedAt: now,
      });

      return {
        status: "updated",
        count: preparedItems.length,
        version: manifest.version,
        manifest,
        updated: true,
      };
    })();

    try {
      return await inFlightSyncPromise;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "تعذر تحديث دليل الأسعار";
      onProgress?.({
        phase: "error",
        loaded: cachedIndexes?.items.length || 0,
        total: cachedIndexes?.items.length || 0,
        percent: 0,
        message,
      });
      throw err;
    } finally {
      inFlightSyncPromise = null;
    }
  },
};
