"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  OfflineService,
  type SyncProgress,
} from "@/lib/offline/offline.service";
import { useNetworkStatus } from "./useNetworkStatus";
import type { CatalogManifest } from "@/types/catalog";

export function useOfflineSync() {
  const isOnline = useNetworkStatus();
  const queryClient = useQueryClient();

  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [syncProgress, setSyncProgress] = useState<SyncProgress | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [catalogVersion, setCatalogVersion] = useState<string | null>(null);
  const [manifest, setManifest] = useState<CatalogManifest | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [storedCount, setStoredCount] = useState<number>(0);

  const isSyncingRef = useRef(false);
  const prevOnlineRef = useRef<boolean | null>(null);

  const refreshMeta = useCallback(async () => {
    try {
      const [version, savedManifest, lastSync, count] = await Promise.all([
        OfflineService.getCatalogVersion(),
        OfflineService.getManifest(),
        OfflineService.getLastSync(),
        OfflineService.getStoredItemsCount(),
      ]);
      setCatalogVersion(version);
      setManifest(savedManifest);
      setLastSyncedAt(lastSync);
      setStoredCount(count);
      return count;
    } catch (err) {
      console.error("[useOfflineSync] Error reading offline metadata:", err);
      return 0;
    }
  }, []);

  const triggerSync = useCallback(
    async (isManual: boolean = false) => {
      const browserOnline =
        typeof navigator !== "undefined" ? navigator.onLine : true;

      if (!browserOnline) {
        if (isManual) {
          toast.warning("أنت غير متصل بالإنترنت حالياً", {
            description: "يعمل الدليل الآن من النسخة المحفوظة على جهازك.",
          });
        }
        return;
      }

      if (isSyncingRef.current) return;

      isSyncingRef.current = true;
      setIsSyncing(true);
      setSyncError(null);

      try {
        const result = await OfflineService.syncCatalog((progress) => {
          setSyncProgress(progress);
        });

        await refreshMeta();

        if (result.updated) {
          await queryClient.invalidateQueries({ queryKey: ["catalog-search"] });
          await queryClient.invalidateQueries({
            queryKey: ["similars-alternatives"],
          });
        }

        if (isManual) {
          if (result.status === "updated") {
            toast.success(
              `تم تحديث الدليل بنجاح (${result.count.toLocaleString("ar-EG")} صنف)`
            );
          } else if (result.status === "up-to-date") {
            toast.success("قائمة الأسعار محدثة بالفعل بأحدث إصدار");
          }
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "تعذر تحديث دليل الأسعار";
        console.error("[useOfflineSync] Sync error:", err);
        setSyncError(message);

        if (isManual) {
          toast.error("تعذر تحديث الأسعار", {
            description: message,
          });
        }
      } finally {
        setIsSyncing(false);
        isSyncingRef.current = false;
      }
    },
    [queryClient, refreshMeta]
  );

  // Boot: immediately load existing Dexie items, then sync manifest when online
  useEffect(() => {
    let isMounted = true;

    async function bootstrapCatalog() {
      try {
        await OfflineService.ensureCatalogLoaded();
        if (!isMounted) return;

        await refreshMeta();
        if (!isMounted) return;
      } catch (err) {
        console.error("[useOfflineSync] Bootstrap error:", err);
      } finally {
        if (isMounted) {
          setIsInitializing(false);
        }
      }

      const browserOnline =
        typeof navigator !== "undefined" ? navigator.onLine : true;

      if (browserOnline && isMounted) {
        await triggerSync(false);
      }
    }

    bootstrapCatalog();

    return () => {
      isMounted = false;
    };
  }, [refreshMeta, triggerSync]);

  // Automatic manifest check when transitioning from offline -> online
  useEffect(() => {
    const wasOnline = prevOnlineRef.current;
    prevOnlineRef.current = isOnline;

    if (wasOnline === false && isOnline) {
      triggerSync(false);
    }
  }, [isOnline, triggerSync]);

  return {
    isOnline,
    isInitializing,
    isSyncing,
    syncProgress,
    syncError,
    catalogVersion,
    manifest,
    lastSyncedAt,
    storedCount,
    isReady: storedCount > 0,
    triggerSync,
    refreshMeta,
  };
}
