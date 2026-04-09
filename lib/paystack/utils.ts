/**
 * SurePrompt — Paystack Utility Functions
 * Helper functions for payment processing
 */

import { CURRENCY_MULTIPLIER, CURRENCY_SYMBOLS, PaystackCurrency, TransactionStatus } from "./types";

/**
 * Generate a unique payment reference using timestamp + random string.
 * Format: SP-<timestamp>-<random6chars>
 */
export function generatePaystackReference(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `SP-${timestamp}-${random}`;
}

/**
 * Convert a human-readable amount (e.g., "1000.00") to the smallest currency unit (kobo, pesewas, etc.)
 */
export function toSmallestUnit(amount: string | number, currency: PaystackCurrency): number {
  const parsed = typeof amount === "string" ? parseFloat(amount.replace(/,/g, "")) : amount;
  if (isNaN(parsed) || parsed <= 0) return 0;
  const multiplier = CURRENCY_MULTIPLIER[currency] ?? 100;
  return Math.round(parsed * multiplier);
}

/**
 * Convert smallest currency unit back to a readable amount string
 */
export function fromSmallestUnit(amount: number, currency: PaystackCurrency): string {
  const multiplier = CURRENCY_MULTIPLIER[currency] ?? 100;
  return (amount / multiplier).toFixed(2);
}

/**
 * Format an amount with currency symbol for display
 */
export function formatAmount(amount: number, currency: PaystackCurrency): string {
  const symbol = CURRENCY_SYMBOLS[currency] ?? "";
  const readable = fromSmallestUnit(amount, currency);
  return `${symbol}${Number(readable).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format a date string for display
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Get a human-readable label for a transaction status
 */
export function getStatusLabel(status: TransactionStatus): string {
  const labels: Record<TransactionStatus, string> = {
    success: "Successful",
    failed: "Failed",
    pending: "Pending",
    abandoned: "Abandoned",
  };
  return labels[status] ?? status;
}

/**
 * Get the color token for a transaction status
 */
export function getStatusColor(status: TransactionStatus): string {
  const colors: Record<TransactionStatus, string> = {
    success: "#00C48C",
    failed: "#EF4444",
    pending: "#F59E0B",
    abandoned: "#9BA1A6",
  };
  return colors[status] ?? "#9BA1A6";
}

/**
 * Validate an email address
 */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Validate a payment amount string
 */
export function isValidAmount(amount: string): boolean {
  const parsed = parseFloat(amount.replace(/,/g, ""));
  return !isNaN(parsed) && parsed > 0;
}

/**
 * Format a number as currency input (comma-separated)
 */
export function formatAmountInput(value: string): string {
  const cleaned = value.replace(/[^0-9.]/g, "");
  const parts = cleaned.split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return parts.slice(0, 2).join(".");
}
