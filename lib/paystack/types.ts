/**
 * SurePrompt — Paystack Payment Types & Interfaces
 * All types for Paystack payment integration
 */

export type PaystackCurrency = "NGN" | "GHS" | "ZAR" | "USD" | "KES" | "EGP";

export type TransactionStatus = "success" | "failed" | "pending" | "abandoned";

export interface PaystackTransaction {
  id: string;
  reference: string;
  amount: number; // in kobo/pesewas (smallest currency unit)
  currency: PaystackCurrency;
  email: string;
  status: TransactionStatus;
  description?: string;
  createdAt: string; // ISO date string
  paidAt?: string; // ISO date string, only if successful
  channel?: string; // e.g., "card", "bank", "ussd"
  metadata?: Record<string, unknown>;
}

export interface PaystackInitParams {
  amount: number; // in kobo/pesewas
  email: string;
  currency?: PaystackCurrency;
  reference?: string;
  description?: string;
  metadata?: Record<string, unknown>;
  channels?: PaystackChannel[];
  subaccount?: string;
  transactionCharge?: number;
  bearer?: "account" | "subaccount";
  plan?: string;
  quantity?: number;
  invoiceLimit?: number;
  splitCode?: string;
  label?: string;
}

export type PaystackChannel =
  | "card"
  | "bank"
  | "ussd"
  | "qr"
  | "mobile_money"
  | "bank_transfer"
  | "eft";

export interface PaystackCallbackData {
  status: "success" | "failed";
  reference: string;
  trans?: string;
  transaction?: string;
  message?: string;
  trxref?: string;
}

export interface PaystackConfig {
  publicKey: string;
  currency: PaystackCurrency;
  channels: PaystackChannel[];
}

export interface PaymentFormData {
  amount: string;
  email: string;
  description: string;
  currency: PaystackCurrency;
}

export const CURRENCY_SYMBOLS: Record<PaystackCurrency, string> = {
  NGN: "₦",
  GHS: "₵",
  ZAR: "R",
  USD: "$",
  KES: "KSh",
  EGP: "E£",
};

export const CURRENCY_MULTIPLIER: Record<PaystackCurrency, number> = {
  NGN: 100, // kobo
  GHS: 100, // pesewas
  ZAR: 100, // cents
  USD: 100, // cents
  KES: 100, // cents
  EGP: 100, // piastres
};
