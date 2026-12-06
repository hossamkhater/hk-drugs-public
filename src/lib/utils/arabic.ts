/**
 * Arabic, English & Active Ingredient Normalization Utilities
 */

/**
 * Normalizes Arabic and mixed-language text for high-accuracy search matching.
 *
 * Rules:
 * - Strips Arabic diacritics (\u064B-\u065F\u0670)
 * - Strips tatweel / kashida (\u0640)
 * - Normalizes Alef variants (أ / إ / آ / ٱ -> ا)
 * - Normalizes Taa Marbutah (ة -> ه)
 * - Normalizes Alef Maksura (ى -> ي)
 * - Normalizes Hamza on Waw / Yaa (ؤ -> و, ئ -> ي)
 * - Lowercases English/Latin characters
 * - Collapses duplicate whitespace and trims
 */
export function normalizeArabic(text: string | undefined | null): string {
  if (!text) return "";

  return text
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/\u0640/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Normalizes English drug names and strings.
 */
export function normalizeEnglish(text: string | undefined | null): string {
  if (!text) return "";
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * Tokenizes a user search string into normalized non-empty tokens.
 */
export function tokenizeSearchQuery(text: string | undefined | null): string[] {
  const normalized = normalizeArabic(text);
  if (!normalized) return [];
  return normalized.split(/\s+/).filter(Boolean);
}

/**
 * Canonicalizes an active ingredient string for matching Similars (مثائل):
 * - Normalizes case & whitespace (and Arabic letters if present)
 * - Splits on separators (+, &, /, ,)
 * - Deduplicates and sorts multi-ingredient parts deterministically
 */
export function canonicalizeActiveIngredient(
  raw: string | undefined | null
): string {
  if (!raw) return "";
  const normalized = normalizeArabic(raw);
  if (!normalized) return "";

  const parts = normalized
    .split(/[+&/,]+/)
    .map((part) => part.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  if (parts.length === 0) return "";

  const uniqueSorted = Array.from(new Set(parts)).sort((a, b) =>
    a < b ? -1 : a > b ? 1 : 0
  );

  return uniqueSorted.join(" + ");
}

/**
 * Formats a date string into an Arabic relative time description.
 */
export function formatRelativeTimeArabic(
  dateInput: string | Date | null | undefined
): string {
  if (!dateInput) return "غير محدد";

  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return "غير محدد";

  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return "الآن";
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    if (diffInMinutes === 1) return "منذ دقيقة";
    if (diffInMinutes === 2) return "منذ دقيقتين";
    if (diffInMinutes >= 3 && diffInMinutes <= 10)
      return `منذ ${diffInMinutes} دقائق`;
    return `منذ ${diffInMinutes} دقيقة`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    if (diffInHours === 1) return "منذ ساعة";
    if (diffInHours === 2) return "منذ ساعتين";
    if (diffInHours >= 3 && diffInHours <= 10)
      return `منذ ${diffInHours} ساعات`;
    return `منذ ${diffInHours} ساعة`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    if (diffInDays === 1) return "منذ يوم";
    if (diffInDays === 2) return "منذ يومين";
    if (diffInDays >= 3 && diffInDays <= 10) return `منذ ${diffInDays} أيام`;
    return `منذ ${diffInDays} يوماً`;
  }

  const diffInWeeks = Math.floor(diffInDays / 7);
  if (diffInWeeks < 4) {
    if (diffInWeeks === 1) return "منذ أسبوع";
    if (diffInWeeks === 2) return "منذ أسبوعين";
    return `منذ ${diffInWeeks} أسابيع`;
  }

  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) {
    if (diffInMonths === 1) return "منذ شهر";
    if (diffInMonths === 2) return "منذ شهرين";
    if (diffInMonths >= 3 && diffInMonths <= 10)
      return `منذ ${diffInMonths} أشهر`;
    return `منذ ${diffInMonths} شهراً`;
  }

  const diffInYears = Math.floor(diffInDays / 365);
  if (diffInYears === 1) return "منذ سنة";
  if (diffInYears === 2) return "منذ سنتين";
  return `منذ ${diffInYears} سنوات`;
}

/**
 * Formats a date into an Arabic-Egyptian string suitable for tooltips.
 */
export function formatExactDateTimeArabic(
  dateInput: string | Date | null | undefined
): string {
  if (!dateInput) return "";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return "";

  try {
    return new Intl.DateTimeFormat("ar-EG", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}
