"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Database,
  EyeOff,
  ServerOff,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { PageWrapper } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { HK_PUBLIC_STORAGE_KEYS } from "@/lib/offline/db";

export default function PrivacyPage() {
  const handleClearPreferencesAndHistory = () => {
    try {
      localStorage.removeItem(HK_PUBLIC_STORAGE_KEYS.recentSearches);
      localStorage.removeItem(HK_PUBLIC_STORAGE_KEYS.cart);
      localStorage.removeItem(HK_PUBLIC_STORAGE_KEYS.pwaInstallDismissed);
      toast.success("تم مسح سجل البحث وقائمة الحاسبة من جهازك بنجاح");
    } catch {
      toast.error("تعذر مسح البيانات المحلية");
    }
  };

  return (
    <PageWrapper
      showHeader={true}
      headerTitle="سياسة الخصوصية"
      headerSubtitle="الشفافية والعمل الكامل على جهازك"
      headerActions={
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-elevated px-3 py-1.5 text-xs font-bold text-text hover:border-accent hover:text-accent-ink transition-colors shadow-2xs"
        >
          <ArrowRight className="w-3.5 h-3.5 text-accent-ink" />
          <span>العودة للدليل</span>
        </Link>
      }
    >
      <div className="space-y-4 pb-10">
        {/* Hero Card */}
        <Card className="border-accent/30 bg-surface">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent-ink">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <CardTitle className="text-base sm:text-lg font-extrabold">
                  خصوصيتك محمية بالكامل 100%
                </CardTitle>
                <p className="text-xs text-text-muted mt-0.5">
                  تطبيق دليل أسعار الأدوية والعناية مصمم للعمل على جهازك فقط بدون أي جمع بيانات أو تتبع.
                </p>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Principle 1 */}
        <Card>
          <CardContent className="p-4 sm:p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-text">
              <EyeOff className="w-4 h-4 text-accent-ink shrink-0" />
              <h2>1. عدم جمع أي بيانات شخصية أو صحية</h2>
            </div>
            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
              لا يتطلب التطبيق إنشاء حساب أو تسجيل دخول، ولا يقوم بجمع أو طلب أي بيانات شخصية (مثل الاسم أو البريد الإلكتروني أو رقم الهاتف أو الموقع الجغرافي)، كما لا يتم جمع أو حفظ أي بيانات صحية أو طبية أو وصفات (روشتات) على أي خادم خارجي.
            </p>
          </CardContent>
        </Card>

        {/* Principle 2 */}
        <Card>
          <CardContent className="p-4 sm:p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-text">
              <ServerOff className="w-4 h-4 text-accent-ink shrink-0" />
              <h2>2. عدم التتبع أو الإرسال إلى خوادم خارجية</h2>
            </div>
            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
              لا يحتوي التطبيق على أدوات تحليلات (Analytics) أو إعلانات أو ملفات تعريف ارتباط تتبعية (Tracking Cookies). جميع عمليات البحث عن الأدوية أو عرض المثائل والبدائل أو حساب إجمالي الروشتة تتم بالكامل داخل متصفحك دون إرسال ما تبحث عنه إلى أي جهة خارجية.
            </p>
          </CardContent>
        </Card>

        {/* Principle 3 */}
        <Card>
          <CardContent className="p-4 sm:p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-text">
              <Database className="w-4 h-4 text-accent-ink shrink-0" />
              <h2>3. التخزين المحلي على جهازك فقط</h2>
            </div>
            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
              عند استخدامك التطبيق لأول مرة أثناء الاتصال بالإنترنت، يتم تنزيل ملف دليل الأسعار العام الثابت وحفظه محلياً داخل متصفحك عبر قاعدة بيانات{" "}
              <code className="px-1.5 py-0.5 rounded bg-muted text-text font-mono text-[11px]" dir="ltr">
                IndexedDB (hk-drugs-public-db)
              </code>{" "}
              لتتمكن من البحث وتصفح الأسعار والمثائل والبدائل لاحقاً بدون إنترنت. كما تُحفظ تفضيلات المظهر وسجل البحث الأخير وقائمة الحاسبة محلياً في{" "}
              <code className="px-1.5 py-0.5 rounded bg-muted text-text font-mono text-[11px]" dir="ltr">
                localStorage (hk_public_*)
              </code>{" "}
              على جهازك فقط، ولا تغادر جهازك أبداً.
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleClearPreferencesAndHistory}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl border border-rose-500/35 bg-rose-500/8 text-danger text-xs font-bold hover:bg-rose-500/15 active:scale-95 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>مسح سجل البحث وقائمة الحاسبة من جهازي</span>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Principle 4: Medical & Pricing Disclaimer */}
        <Card className="border-amber-500/35 bg-amber-500/8">
          <CardContent className="p-4 sm:p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-text">
              <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <h2>4. إخلاء المسؤولية الطبية والتسعيرية</h2>
            </div>
            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
              الأسعار المدرجة في الدليل استرشادية وفقاً للبيانات المتاحة وقد تختلف في الصيدليات حسب التحديثات السعرية الرسمية أو التشغيلات. كما أن عرض المثائل والبدائل يهدف للتعريف والاسترشاد السعري فقط، ولا يُعد نصيحة طبية أو وصفة علاجية بأي حال، ولا يُغني مطلقاً عن استشارة الطبيب المعالج أو الصيدلي المختص قبل استخدام أو استبدال أي دواء.
            </p>
          </CardContent>
        </Card>

        <div className="pt-2 text-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-xl bg-accent text-accent-foreground text-sm font-extrabold shadow-xs hover:brightness-105 active:scale-95 transition-all"
          >
            <ArrowRight className="w-4 h-4" />
            <span>الانتقال إلى دليل الأسعار</span>
          </Link>
        </div>
      </div>
    </PageWrapper>
  );
}
