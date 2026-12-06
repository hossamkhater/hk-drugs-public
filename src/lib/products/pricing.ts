import { roundCurrency } from "@/lib/utils/format";
import type { SaleType } from "@/types/cart";

/**
 * Official Public Pricing Helpers (Single Public Price Only)
 */

export function resolveUnitPrice(packPrice: number, unitsPerPack: number): number {
  const safePack = roundCurrency(packPrice);
  const safeUnits = Number.isFinite(unitsPerPack) && unitsPerPack > 1 ? unitsPerPack : 1;
  if (safeUnits <= 1) {
    return safePack;
  }
  return roundCurrency(safePack / safeUnits);
}

export function resolveSalePrice(
  item: { p: number; u: number },
  saleType: SaleType
): number {
  if (saleType === "pack") {
    return roundCurrency(item.p);
  }
  return resolveUnitPrice(item.p, item.u);
}
