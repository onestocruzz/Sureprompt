/**
 * SurePrompt — Paystack Context Provider
 * Provides global Paystack payment state to the entire app
 */

import React, { createContext, useContext } from "react";
import { usePaystack, UsePaystackReturn } from "@/hooks/use-paystack";

const PaystackContext = createContext<UsePaystackReturn | null>(null);

export function PaystackProvider({ children }: { children: React.ReactNode }) {
  const paystack = usePaystack();
  return (
    <PaystackContext.Provider value={paystack}>
      {children}
    </PaystackContext.Provider>
  );
}

/**
 * Hook to access Paystack payment state from any screen or component.
 * Must be used inside <PaystackProvider>.
 */
export function usePaystackContext(): UsePaystackReturn {
  const ctx = useContext(PaystackContext);
  if (!ctx) {
    throw new Error("usePaystackContext must be used within a PaystackProvider");
  }
  return ctx;
}
