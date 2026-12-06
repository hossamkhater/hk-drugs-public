/**
 * Public Prescription & Items Calculator Types (Single Official Price)
 */

export type SaleType = "pack" | "unit";

export interface CartItem {
  itemId: string;
  displayName: string;
  englishName?: string;
  unitName: string;
  unitsPerPack: number;
  packPrice: number;
  unitPrice: number;
  saleType: SaleType;
  quantity: number;
  lineTotal: number;
}

export interface CartSummary {
  itemsCount: number;
  totalUnitsCount: number;
  grandTotal: number;
}
