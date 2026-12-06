"use client";

import React, { ReactNode, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { ThemeProvider, useTheme } from "./ThemeProvider";
import { CartProvider } from "./CartProvider";
import { PwaRegistrar } from "@/components/pwa";

interface ProvidersProps {
  children: ReactNode;
}

function ThemedToaster() {
  const { theme } = useTheme();
  return (
    <Toaster
      position="top-center"
      dir="rtl"
      theme={theme}
      richColors
      closeButton
      duration={3000}
    />
  );
}

/**
 * Global Application Providers Wrapper
 *
 * 100% client-side offline-first stack:
 * 1. ThemeProvider (Light/Dark theme persistence via hk_public_theme)
 * 2. QueryClientProvider (TanStack React Query caching & state invalidation)
 * 3. CartProvider (Local prescription/items calculator)
 * 4. PwaRegistrar + Sonner Toast Notification Center
 */
export function Providers({ children }: ProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
            staleTime: 1000 * 60 * 5,
          },
        },
      })
  );

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <CartProvider>
          {children}
          <PwaRegistrar />
          <ThemedToaster />
        </CartProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
