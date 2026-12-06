"use client";

import React, { useState, useEffect } from "react";
import { Download, Share2, X, Smartphone } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const STORAGE_DISMISS_KEY = "hk_public_pwa_install_dismissed";

/**
 * Mobile Install PWA Banner (Android + iOS Safari Support)
 */
export function InstallPwaBanner() {
  const [installPromptEvent, setInstallPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [showAndroidBanner, setShowAndroidBanner] = useState(false);
  const [showIosBanner, setShowIosBanner] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in navigator && (navigator as unknown as { standalone: boolean }).standalone === true);

    if (isStandalone) {
      return;
    }

    const isDismissed = localStorage.getItem(STORAGE_DISMISS_KEY) === "true";
    if (isDismissed) {
      return;
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPromptEvent(e as BeforeInstallPromptEvent);
      setShowAndroidBanner(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIos =
      /iphone|ipad|ipod/.test(userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

    const isSafari =
      /safari/.test(userAgent) && !/chrome|crios|fxios|edg/.test(userAgent);

    if (isIos && isSafari && !isStandalone) {
      setShowIosBanner(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installPromptEvent) return;

    await installPromptEvent.prompt();
    const choice = await installPromptEvent.userChoice;

    if (choice.outcome === "accepted") {
      setShowAndroidBanner(false);
    }
    setInstallPromptEvent(null);
  };

  const handleDismiss = () => {
    setShowAndroidBanner(false);
    setShowIosBanner(false);
    try {
      localStorage.setItem(STORAGE_DISMISS_KEY, "true");
    } catch {
      // Ignore localStorage errors
    }
  };

  if (!showAndroidBanner && !showIosBanner) {
    return null;
  }

  return (
    <aside
      aria-label="تثبيت التطبيق على الشاشة الرئيسية"
      className="w-full rounded-2xl border border-accent/30 bg-surface-elevated p-3 shadow-sm animate-in fade-in slide-in-from-top-2 duration-200"
    >
      {/* Android / Chromium Banner */}
      {showAndroidBanner && (
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground shadow-2xs">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-text">
                ثبّت حاسبة الصيدلية على هاتفك
              </h4>
              <p className="text-[11px] text-text-muted">
                تشغيل سريع كأي تطبيق هاتف مع دعم كامل للعمل بدون إنترنت
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-accent text-accent-foreground text-xs font-extrabold hover:brightness-105 active:scale-95 transition-all shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>تثبيت التطبيق</span>
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-muted transition-colors"
              aria-label="إغلاق التنبيه"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* iOS Safari Banner */}
      {showIosBanner && !showAndroidBanner && (
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-text-muted">
            <Share2 className="w-4 h-4 text-accent-ink shrink-0" />
            <span>
              لتثبيت التطبيق على آيفون: اضغط زر المشاركة{" "}
              <strong className="text-text">[Share]</strong> ثم اختر{" "}
              <strong className="text-accent-ink">&quot;إضافة إلى الشاشة الرئيسية&quot;</strong>.
            </span>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-text-muted hover:bg-muted shrink-0"
            aria-label="إغلاق التنبيه"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </aside>
  );
}
