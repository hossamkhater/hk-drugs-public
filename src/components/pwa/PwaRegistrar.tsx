"use client";

import { useEffect } from "react";
import { toast } from "sonner";

/**
 * Service Worker Registration & Live Update Recovery Manager
 *
 * Requirements:
 * - Registers /sw.js safely on the client
 * - Guarded controllerchange listener preventing infinite reload loops
 * - Displays an Arabic Sonner toast with "تحديث الآن" action when a new version is waiting
 */
export function PwaRegistrar() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    let refreshing = false;

    // Guard against infinite reload loops when the new SW takes control
    const handleControllerChange = () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);

    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        // If a service worker is already waiting, prompt for update
        if (registration.waiting) {
          promptUserForUpdate(registration.waiting);
        }

        // Detect newly found worker updates
        registration.addEventListener("updatefound", () => {
          const newWorker = registration.installing;
          if (!newWorker) return;

          newWorker.addEventListener("statechange", () => {
            if (
              newWorker.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              promptUserForUpdate(newWorker);
            }
          });
        });
      })
      .catch((error) => {
        console.error("[PWA] Service Worker registration failed:", error);
      });

    return () => {
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        handleControllerChange
      );
    };
  }, []);

  function promptUserForUpdate(worker: ServiceWorker) {
    toast.info("يتوفر تحديث جديد للتطبيق", {
      description: "اضغط على تحديث الآن لتطبيق أحدث الميزات وقواعد البيانات.",
      duration: Infinity,
      action: {
        label: "تحديث الآن",
        onClick: () => {
          worker.postMessage({ type: "SKIP_WAITING" });
        },
      },
    });
  }

  return null;
}
