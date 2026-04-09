import { describe, it, expect } from "vitest";
import {
  generatePaystackReference,
  toSmallestUnit,
  fromSmallestUnit,
  formatAmount,
  isValidEmail,
  isValidAmount,
  formatAmountInput,
  getStatusLabel,
  getStatusColor,
} from "../utils";

describe("Paystack Utils", () => {
  describe("generatePaystackReference", () => {
    it("should generate a reference starting with SP-", () => {
      const ref = generatePaystackReference();
      expect(ref).toMatch(/^SP-/);
    });

    it("should generate unique references", () => {
      const refs = new Set(Array.from({ length: 10 }, () => generatePaystackReference()));
      expect(refs.size).toBe(10);
    });
  });

  describe("toSmallestUnit", () => {
    it("should convert NGN amount to kobo", () => {
      expect(toSmallestUnit("100", "NGN")).toBe(10000);
    });

    it("should handle decimal amounts", () => {
      expect(toSmallestUnit("1.50", "NGN")).toBe(150);
    });

    it("should handle comma-formatted amounts", () => {
      expect(toSmallestUnit("1,000", "NGN")).toBe(100000);
    });

    it("should return 0 for invalid amounts", () => {
      expect(toSmallestUnit("abc", "NGN")).toBe(0);
      expect(toSmallestUnit("-5", "NGN")).toBe(0);
    });
  });

  describe("fromSmallestUnit", () => {
    it("should convert kobo back to NGN", () => {
      expect(fromSmallestUnit(10000, "NGN")).toBe("100.00");
    });
  });

  describe("formatAmount", () => {
    it("should format NGN amounts with naira symbol", () => {
      expect(formatAmount(10000, "NGN")).toContain("₦");
      expect(formatAmount(10000, "NGN")).toContain("100.00");
    });

    it("should format USD amounts with dollar symbol", () => {
      expect(formatAmount(500, "USD")).toContain("$");
    });
  });

  describe("isValidEmail", () => {
    it("should validate correct emails", () => {
      expect(isValidEmail("user@example.com")).toBe(true);
      expect(isValidEmail("test+tag@domain.co.uk")).toBe(true);
    });

    it("should reject invalid emails", () => {
      expect(isValidEmail("notanemail")).toBe(false);
      expect(isValidEmail("@domain.com")).toBe(false);
      expect(isValidEmail("")).toBe(false);
    });
  });

  describe("isValidAmount", () => {
    it("should validate positive amounts", () => {
      expect(isValidAmount("100")).toBe(true);
      expect(isValidAmount("0.50")).toBe(true);
      expect(isValidAmount("1,000.00")).toBe(true);
    });

    it("should reject invalid amounts", () => {
      expect(isValidAmount("0")).toBe(false);
      expect(isValidAmount("-5")).toBe(false);
      expect(isValidAmount("abc")).toBe(false);
    });
  });

  describe("formatAmountInput", () => {
    it("should add commas to large numbers", () => {
      expect(formatAmountInput("1000")).toBe("1,000");
      expect(formatAmountInput("1000000")).toBe("1,000,000");
    });

    it("should preserve decimal part", () => {
      expect(formatAmountInput("1000.50")).toBe("1,000.50");
    });
  });

  describe("getStatusLabel", () => {
    it("should return correct labels", () => {
      expect(getStatusLabel("success")).toBe("Successful");
      expect(getStatusLabel("failed")).toBe("Failed");
      expect(getStatusLabel("pending")).toBe("Pending");
      expect(getStatusLabel("abandoned")).toBe("Abandoned");
    });
  });

  describe("getStatusColor", () => {
    it("should return green for success", () => {
      expect(getStatusColor("success")).toBe("#00C48C");
    });

    it("should return red for failed", () => {
      expect(getStatusColor("failed")).toBe("#EF4444");
    });
  });
});
