/**
 * Pharmacy Price Calculator - Currency & Number Formatting Utilities
 */

/**
 * Safely rounds a currency amount to 2 decimal places.
 * Prevents floating-point precision artifacts (e.g. 45.099999999999994), NaN, and Infinity.
 *
 * @param value - Numeric value to round
 * @returns Clean numeric value with max 2 decimal places
 */
export function roundCurrency(value: number | string | null | undefined): number {
  if (value === null || value === undefined || value === "") return 0;
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num) || !isFinite(num)) return 0;
  return Math.round(num * 100) / 100;
}

/**
 * Formats a monetary amount into standard Egyptian Pound currency notation (ج.م).
 *
 * Specific Behavioral Requirements:
 * - Input: 120    -> Output: "120 ج.م"
 * - Input: 120.50 -> Output: "120.50 ج.م"
 * - Input: 120.00 -> Output: "120 ج.م"
 *
 * @param amount - The numeric or string price amount
 * @returns Formatted currency string in Arabic RTL format
 */
export function formatCurrencyEGP(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined || amount === "") {
    return "0 ج.م";
  }

  const num = typeof amount === "string" ? parseFloat(amount) : amount;

  if (isNaN(num) || !isFinite(num)) {
    return "0 ج.م";
  }

  // Round first to eliminate floating point artifacts
  const rounded = roundCurrency(num);

  // Integer amounts (or exact .00 values) format without decimal places
  if (Number.isInteger(rounded)) {
    return `${rounded} ج.م`;
  }

  // Fractional values format with standard 2 decimal precision
  return `${rounded.toFixed(2)} ج.م`;
}

/**
 * Parses a user input string into a valid numeric price.
 * Handles both Western Arabic digits (0-9) and Eastern Arabic digits (٠-٩).
 */
export function parseLocalizedNumber(input: string): number {
  if (!input) return 0;

  // Convert Eastern Arabic numerals (٠١٢٣٤٥٦٧٨٩) to standard digits
  const standardDigits = input
    .replace(/[٠-٩]/g, (digit) => "٠١٢٣٤٥٦٧٨٩".indexOf(digit).toString())
    .replace(/[٫,]/g, "."); // Support Arabic decimal separator

  const parsed = parseFloat(standardDigits);
  return isNaN(parsed) || !isFinite(parsed) ? 0 : roundCurrency(parsed);
}
