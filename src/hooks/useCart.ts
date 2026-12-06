"use client";

import { useCartContext, type CartContextType } from "@/providers/CartProvider";

/**
 * Hook to access pharmacy cart state, suspended customer carts, and financial calculations
 */
export function useCart(): CartContextType {
  return useCartContext();
}

export type { CartContextType };
