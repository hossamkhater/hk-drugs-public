"use client";

import { useState, useEffect } from "react";

/**
 * Hydration-Safe Network Status Hook
 *
 * Rules:
 * - Initializes `isOnline` to `true` on initial render to prevent SSR hydration mismatch.
 * - Queries `navigator.onLine` and attaches window listeners strictly inside `useEffect`.
 */
export function useNetworkStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(true);

  useEffect(() => {
    // Sync with actual browser status after mount
    if (typeof navigator !== "undefined" && typeof navigator.onLine === "boolean") {
      setIsOnline(navigator.onLine);
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return isOnline;
}
