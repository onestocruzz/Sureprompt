/**
 * SurePrompt — Paystack Module Barrel Export
 *
 * Import everything you need from this single entry point:
 *
 * @example
 * import { usePaystackContext, formatAmount, generatePaystackReference, PaystackProvider } from "@/lib/paystack";
 */

// Types & Constants
export * from "./types";

// Utility Functions
export * from "./utils";

// Storage (AsyncStorage persistence)
export * from "./storage";

// Context & Provider
export { PaystackProvider, usePaystackContext } from "./context";

// Re-export library components for convenience
export {
  PaystackProvider as LibPaystackProvider,
  PaystackContext as LibPaystackContext,
  usePaystack as useLibPaystack,
  PaystackProps,
} from "react-native-paystack-webview";
