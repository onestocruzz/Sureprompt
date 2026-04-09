/**
 * SurePrompt — usePaystack Hook
 * Central hook for managing Paystack payment state, config, and transactions
 */

import { useCallback, useEffect, useState } from "react";
import {
  clearTransactions,
  loadPaystackConfig,
  loadTransactions,
  savePaystackConfig,
  savePublicKey,
  saveTransaction,
  updateTransaction,
} from "@/lib/paystack/storage";
import {
  PaystackCallbackData,
  PaystackConfig,
  PaystackCurrency,
  PaystackTransaction,
  TransactionStatus,
} from "@/lib/paystack/types";
import { generatePaystackReference } from "@/lib/paystack/utils";

export interface UsePaystackReturn {
  // Config
  config: PaystackConfig;
  isConfigured: boolean;
  saveConfig: (updates: Partial<PaystackConfig>) => Promise<void>;
  saveKey: (key: string) => Promise<void>;

  // Transactions
  transactions: PaystackTransaction[];
  isLoadingTransactions: boolean;
  refreshTransactions: () => Promise<void>;
  clearHistory: () => Promise<void>;

  // Payment lifecycle
  currentReference: string | null;
  startPayment: (params: {
    amount: number;
    email: string;
    currency?: PaystackCurrency;
    description?: string;
  }) => PaystackTransaction;
  handleSuccess: (data: PaystackCallbackData) => Promise<void>;
  handleFailure: (data: PaystackCallbackData) => Promise<void>;
  handleCancel: () => Promise<void>;
}

export function usePaystack(): UsePaystackReturn {
  const [config, setConfig] = useState<PaystackConfig>({
    publicKey: "",
    currency: "NGN",
    channels: ["card", "bank", "ussd", "bank_transfer"],
  });
  const [transactions, setTransactions] = useState<PaystackTransaction[]>([]);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(true);
  const [currentReference, setCurrentReference] = useState<string | null>(null);

  // Load config and transactions on mount
  useEffect(() => {
    (async () => {
      const [cfg, txns] = await Promise.all([loadPaystackConfig(), loadTransactions()]);
      setConfig(cfg);
      setTransactions(txns);
      setIsLoadingTransactions(false);
    })();
  }, []);

  const refreshTransactions = useCallback(async () => {
    setIsLoadingTransactions(true);
    const txns = await loadTransactions();
    setTransactions(txns);
    setIsLoadingTransactions(false);
  }, []);

  const saveConfig = useCallback(async (updates: Partial<PaystackConfig>) => {
    await savePaystackConfig(updates);
    setConfig((prev) => ({ ...prev, ...updates }));
  }, []);

  const saveKey = useCallback(async (key: string) => {
    await savePublicKey(key);
    setConfig((prev) => ({ ...prev, publicKey: key }));
  }, []);

  const clearHistory = useCallback(async () => {
    await clearTransactions();
    setTransactions([]);
  }, []);

  /**
   * Initializes a new pending transaction and returns it.
   * Call this before opening the Paystack WebView.
   */
  const startPayment = useCallback(
    (params: {
      amount: number;
      email: string;
      currency?: PaystackCurrency;
      description?: string;
    }): PaystackTransaction => {
      const reference = generatePaystackReference();
      const transaction: PaystackTransaction = {
        id: reference,
        reference,
        amount: params.amount,
        currency: params.currency ?? config.currency,
        email: params.email,
        status: "pending",
        description: params.description,
        createdAt: new Date().toISOString(),
      };
      setCurrentReference(reference);
      // Save immediately as pending
      saveTransaction(transaction).then(() => {
        setTransactions((prev) => [transaction, ...prev.filter((t) => t.reference !== reference)]);
      });
      return transaction;
    },
    [config.currency]
  );

  /**
   * Called when Paystack checkout succeeds
   */
  const handleSuccess = useCallback(
    async (data: PaystackCallbackData) => {
      const ref = data.reference ?? currentReference;
      if (!ref) return;
      const paidAt = new Date().toISOString();
      await updateTransaction(ref, {
        status: "success" as TransactionStatus,
        paidAt,
        metadata: { trans: data.trans, trxref: data.trxref },
      });
      setTransactions((prev) =>
        prev.map((t) =>
          t.reference === ref ? { ...t, status: "success", paidAt } : t
        )
      );
      setCurrentReference(null);
    },
    [currentReference]
  );

  /**
   * Called when Paystack checkout fails
   */
  const handleFailure = useCallback(
    async (data: PaystackCallbackData) => {
      const ref = data.reference ?? currentReference;
      if (!ref) return;
      await updateTransaction(ref, {
        status: "failed" as TransactionStatus,
        metadata: { message: data.message },
      });
      setTransactions((prev) =>
        prev.map((t) =>
          t.reference === ref ? { ...t, status: "failed" } : t
        )
      );
      setCurrentReference(null);
    },
    [currentReference]
  );

  /**
   * Called when user cancels the Paystack checkout
   */
  const handleCancel = useCallback(async () => {
    if (!currentReference) return;
    await updateTransaction(currentReference, {
      status: "abandoned" as TransactionStatus,
    });
    setTransactions((prev) =>
      prev.map((t) =>
        t.reference === currentReference ? { ...t, status: "abandoned" } : t
      )
    );
    setCurrentReference(null);
  }, [currentReference]);

  return {
    config,
    isConfigured: Boolean(config.publicKey),
    saveConfig,
    saveKey,
    transactions,
    isLoadingTransactions,
    refreshTransactions,
    clearHistory,
    currentReference,
    startPayment,
    handleSuccess,
    handleFailure,
    handleCancel,
  };
}
