import React from "react";
import Link from "next/link";
import { ShieldAlert, ShieldCheck } from "lucide-react";

export interface MedicalDisclaimerProps {
  className?: string;
}

/**
 * Visible Medical & Pricing Disclaimer Banner + Privacy Link
 */
export function MedicalDisclaimer({ className = "" }: MedicalDisclaimerProps) {
  return (
    <section
      aria-label="إخلاء المسؤولية الطبية والتسعيرية"
      className={`rounded-2xl border border-amber-500/35 bg-amber-500/8 p-3.5 space-y-2 text-xs text-text leading-relaxed ${className}`}
    >
      <div className="flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <p className="text-[11px] sm:text-xs text-text-muted leading-relaxed">
          <strong className="text-text font-extrabold">تنبيه طبي وتسعيري: </strong>
          الأسعار المعروضة استرشادية وفقاً لبيانات الدليل المتاحة وقد تختلف بالصيدليات. المعلومات الواردة للتوعية والاسترشاد السعري فقط ولا تُعد نصيحة طبية ولا تُغني عن استشارة الطبيب أو الصيدلي.
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-amber-500/20 text-[11px]">
        <span className="text-text-muted">
          جميع البيانات تُحفظ على جهازك فقط بدون أي تتبع.
        </span>
        <Link
          href="/privacy"
          className="inline-flex items-center gap-1 font-extrabold text-accent-ink hover:underline shrink-0"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>سياسة الخصوصية</span>
        </Link>
      </div>
    </section>
  );
}
