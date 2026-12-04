// Money helpers. Amounts are always integer minor units (e.g. cents).
// Never use floats for amounts.

import type { Currency } from "@shared/types";

const CURRENCY_CONFIG: Record<Currency, { symbol: string; locale: string; minorUnits: number }> = {
  USD: { symbol: "$", locale: "en-US", minorUnits: 100 },
  GBP: { symbol: "£", locale: "en-GB", minorUnits: 100 },
  EUR: { symbol: "€", locale: "de-DE", minorUnits: 100 },
  NGN: { symbol: "₦", locale: "en-NG", minorUnits: 100 },
};

/**
 * Formats an integer minor-unit amount to a locale string.
 * formatMoney(150000, "USD") → "$1,500.00"
 */
export function formatMoney(amountMinor: number, currency: Currency): string {
  if (!Number.isInteger(amountMinor) || amountMinor < 0) {
    throw new RangeError(`amount must be a non-negative integer, got ${amountMinor}`);
  }
  const { locale, minorUnits } = CURRENCY_CONFIG[currency];
  const major = amountMinor / minorUnits;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(major);
}

/**
 * Parses a formatted money string back to integer minor units.
 * Strips all non-digit characters except the decimal separator.
 * parseMoney("$1,500.00", "USD") → 150000
 */
export function parseMoney(formatted: string, currency: Currency): number {
  const { minorUnits } = CURRENCY_CONFIG[currency];
  // Remove everything except digits and dots/commas used as decimal
  const digits = formatted.replace(/[^\d.,]/g, "");
  // Treat last separator (. or ,) as decimal if followed by exactly 2 digits
  const normalized = digits.replace(/[,.](\d{2})$/, ".$1").replace(/[,.]/g, "");
  const parsed = parseFloat(normalized);
  if (isNaN(parsed)) throw new Error(`could not parse money string: ${formatted}`);
  return Math.round(parsed * (minorUnits / 100) * 100);
}
