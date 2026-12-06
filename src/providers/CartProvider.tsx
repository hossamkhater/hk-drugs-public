"use client";

import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
  useEffect,
  ReactNode,
} from "react";
import { toast } from "sonner";
import { roundCurrency } from "@/lib/utils/format";
import { resolveSalePrice } from "@/lib/products/pricing";
import { HK_PUBLIC_STORAGE_KEYS } from "@/lib/offline/db";
import type { CatalogItem } from "@/types/catalog";
import type { CartItem, CartSummary, SaleType } from "@/types/cart";

const STORAGE_KEY = HK_PUBLIC_STORAGE_KEYS.cart;
const STORAGE_VERSION = 1;

interface StoredCartPayload {
  version: number;
  items: CartItem[];
}

export interface CartContextType {
  items: CartItem[];
  summary: CartSummary;
  isHydrated: boolean;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: CatalogItem, saleType: SaleType) => void;
  increaseQuantity: (itemId: string, saleType: SaleType) => void;
  decreaseQuantity: (itemId: string, saleType: SaleType) => void;
  removeItem: (itemId: string, saleType: SaleType) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [items, setItems] = useState<CartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  // Hydrate calculator items safely on the client
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredCartPayload;
        if (
          parsed &&
          parsed.version === STORAGE_VERSION &&
          Array.isArray(parsed.items)
        ) {
          const validItems: CartItem[] = parsed.items
            .filter(
              (row) =>
                row &&
                typeof row.itemId === "string" &&
                typeof row.displayName === "string" &&
                (row.saleType === "pack" || row.saleType === "unit") &&
                Number(row.unitPrice) > 0
            )
            .map((row) => {
              const quantity = Math.max(1, Math.round(Number(row.quantity) || 1));
              const unitPrice = roundCurrency(row.unitPrice);
              return {
                itemId: row.itemId,
                displayName: row.displayName,
                englishName: row.englishName,
                unitName: row.unitName || "قطعة",
                unitsPerPack: Math.max(1, Math.round(Number(row.unitsPerPack) || 1)),
                packPrice: roundCurrency(row.packPrice || unitPrice),
                unitPrice,
                saleType: row.saleType,
                quantity,
                lineTotal: roundCurrency(quantity * unitPrice),
              };
            });
          setItems(validItems);
        }
      }
    } catch (err) {
      console.error("[CartProvider] Failed to parse local cart:", err);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage error
      }
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Persist changes locally after hydration
  useEffect(() => {
    if (!isHydrated) return;
    try {
      const payload: StoredCartPayload = {
        version: STORAGE_VERSION,
        items,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
      console.error("[CartProvider] Failed to persist local cart:", err);
    }
  }, [items, isHydrated]);

  const addItem = useCallback((item: CatalogItem, saleType: SaleType) => {
    const effectiveSaleType: SaleType =
      saleType === "unit" && item.u > 1 ? "unit" : "pack";
    const displayName = item.na || item.ne || "صنف";
    const unitName = item.un || (item.u > 1 ? "قطعة" : "عبوة");
    const unitPrice = resolveSalePrice(item, effectiveSaleType);

    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex(
        (row) => row.itemId === item.i && row.saleType === effectiveSaleType
      );

      if (existingIndex > -1) {
        const next = [...prevItems];
        const existing = next[existingIndex];
        const newQty = existing.quantity + 1;
        next[existingIndex] = {
          ...existing,
          displayName,
          englishName: item.ne,
          unitName,
          unitsPerPack: item.u,
          packPrice: roundCurrency(item.p),
          unitPrice,
          quantity: newQty,
          lineTotal: roundCurrency(newQty * unitPrice),
        };
        return next;
      }

      const newRow: CartItem = {
        itemId: item.i,
        displayName,
        englishName: item.ne,
        unitName,
        unitsPerPack: item.u,
        packPrice: roundCurrency(item.p),
        unitPrice,
        saleType: effectiveSaleType,
        quantity: 1,
        lineTotal: unitPrice,
      };
      return [...prevItems, newRow];
    });

    const saleLabel = effectiveSaleType === "pack" ? "عبوة" : unitName;
    toast.success(`تمت إضافة ${saleLabel} إلى الحاسبة`, {
      description: displayName,
    });
  }, []);

  const increaseQuantity = useCallback((itemId: string, saleType: SaleType) => {
    setItems((prev) =>
      prev.map((row) => {
        if (row.itemId === itemId && row.saleType === saleType) {
          const newQty = row.quantity + 1;
          return {
            ...row,
            quantity: newQty,
            lineTotal: roundCurrency(newQty * row.unitPrice),
          };
        }
        return row;
      })
    );
  }, []);

  const decreaseQuantity = useCallback((itemId: string, saleType: SaleType) => {
    setItems((prev) =>
      prev
        .map((row) => {
          if (row.itemId === itemId && row.saleType === saleType) {
            const newQty = row.quantity - 1;
            if (newQty <= 0) return null;
            return {
              ...row,
              quantity: newQty,
              lineTotal: roundCurrency(newQty * row.unitPrice),
            };
          }
          return row;
        })
        .filter((row): row is CartItem => row !== null)
    );
  }, []);

  const removeItem = useCallback((itemId: string, saleType: SaleType) => {
    setItems((prev) =>
      prev.filter(
        (row) => !(row.itemId === itemId && row.saleType === saleType)
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const summary: CartSummary = useMemo(() => {
    let itemsCount = 0;
    let totalUnitsCount = 0;
    let grandTotalRaw = 0;

    for (const row of items) {
      itemsCount += 1;
      totalUnitsCount += row.quantity;
      grandTotalRaw += row.lineTotal;
    }

    return {
      itemsCount,
      totalUnitsCount,
      grandTotal: roundCurrency(grandTotalRaw),
    };
  }, [items]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  return (
    <CartContext.Provider
      value={{
        items,
        summary,
        isHydrated,
        isDrawerOpen,
        setIsDrawerOpen,
        openDrawer,
        closeDrawer,
        addItem,
        increaseQuantity,
        decreaseQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCartContext(): CartContextType {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCartContext must be used within a CartProvider");
  }
  return context;
}
