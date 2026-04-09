/**
 * SurePrompt — Paystack Storage Module
 * Persists transactions and Paystack configuration using AsyncStorage
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { PaystackConfig, PaystackCurrency, PaystackTransaction } from "./types";

const KEYS = {
  TRANSACTIONS: "sureprompt:transactions",
  CONFIG: "sureprompt:paystack_config",
} as const;

// ─── Transaction Storage ──────────────────────────────────────────────────────

/**
 * Load all saved transactions from AsyncStorage
 */
export async function loadTransactions(): Promise<PaystackTransaction[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
    if (!raw) return [];
    return JSON.parse(raw) as PaystackTransaction[];
  } catch {
    return [];
  }
}

/**
 * Save a new transaction (prepended to the list, newest first)
 */
export async function saveTransaction(transaction: PaystackTransaction): Promise<void> {
  const existing = await loadTransactions();
  // Prevent duplicates by reference
  const filtered = existing.filter((t) => t.reference !== transaction.reference);
  const updated = [transaction, ...filtered];
  await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(updated));
}

/**
 * Update an existing transaction by reference
 */
export async function updateTransaction(
  reference: string,
  updates: Partial<PaystackTransaction>
): Promise<void> {
  const existing = await loadTransactions();
  const updated = existing.map((t) =>
    t.reference === reference ? { ...t, ...updates } : t
  );
  await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(updated));
}

/**
 * Clear all transaction history
 */
export async function clearTransactions(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.TRANSACTIONS);
}

// ─── Paystack Config Storage ──────────────────────────────────────────────────

const DEFAULT_CONFIG: PaystackConfig = {
  publicKey: "",
  currency: "NGN",
  channels: ["card", "bank", "ussd", "bank_transfer"],
};

/**
 * Load saved Paystack configuration
 */
export async function loadPaystackConfig(): Promise<PaystackConfig> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.CONFIG);
    if (!raw) return DEFAULT_CONFIG;
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) } as PaystackConfig;
  } catch {
    return DEFAULT_CONFIG;
  }
}

/**
 * Save Paystack configuration (public key, currency, channels)
 */
export async function savePaystackConfig(config: Partial<PaystackConfig>): Promise<void> {
  const existing = await loadPaystackConfig();
  const updated = { ...existing, ...config };
  await AsyncStorage.setItem(KEYS.CONFIG, JSON.stringify(updated));
}

/**
 * Save only the Paystack public key
 */
export async function savePublicKey(publicKey: string): Promise<void> {
  await savePaystackConfig({ publicKey });
}

/**
 * Save preferred currency
 */
export async function savePreferredCurrency(currency: PaystackCurrency): Promise<void> {
  await savePaystackConfig({ currency });
}
