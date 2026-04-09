/**
 * SurePrompt — Paystack Checkout Screen
 * Full-screen Paystack payment checkout using react-native-paystack-webview v5
 * Uses PaystackProvider + usePaystack hook pattern
 */

import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  PaystackProvider as LibPaystackProvider,
  usePaystack as useLibPaystack,
  PaystackProps,
} from "react-native-paystack-webview";
import { usePaystackContext } from "@/lib/paystack/context";
import { useColors } from "@/hooks/use-colors";
import { formatAmount } from "@/lib/paystack/utils";
import { PaystackCurrency } from "@/lib/paystack/types";

// Inner component that uses the library's usePaystack hook
function CheckoutInner() {
  const router = useRouter();
  const colors = useColors();
  const { handleSuccess, handleFailure, handleCancel, config } = usePaystackContext();
  const { popup } = useLibPaystack();

  const params = useLocalSearchParams<{
    amount: string;
    email: string;
    reference: string;
    currency: string;
    description?: string;
  }>();

  const amount = parseInt(params.amount ?? "0", 10);
  const currency = (params.currency ?? "NGN") as PaystackCurrency;
  const email = params.email ?? "";
  const reference = params.reference ?? "";

  const initiatePayment = useCallback(() => {
    popup.checkout({
      email,
      amount,
      reference,
      metadata: {
        description: params.description ?? "",
        currency,
      },
        onSuccess: async (data) => {
        await handleSuccess({
          status: "success",
          reference: data.reference ?? reference,
        });
        router.replace({
          pathname: "/(tabs)/history" as any,
          params: {
            successRef: data.reference ?? reference,
          },
        });
      },
      onCancel: async () => {
        await handleCancel();
        Alert.alert(
          "Payment Cancelled",
          "You cancelled the payment. You can try again anytime.",
          [{ text: "OK", onPress: () => router.back() }]
        );
      },
    });
  }, [popup, email, amount, reference, currency, params.description, handleSuccess, handleCancel, router]);

  // Auto-start payment when screen mounts
  useEffect(() => {
    const timer = setTimeout(initiatePayment, 500);
    return () => clearTimeout(timer);
  }, [initiatePayment]);

  if (!config.publicKey) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorTitle, { color: colors.foreground }]}>
          Paystack Not Configured
        </Text>
        <Text style={[styles.errorText, { color: colors.muted }]}>
          Please add your Paystack Public Key in Settings before making payments.
        </Text>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: colors.primary }]}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.loadingText, { color: colors.muted }]}>
        Opening Paystack checkout...
      </Text>
      <Text style={[styles.amountText, { color: colors.foreground }]}>
        {formatAmount(amount, currency)}
      </Text>
      <TouchableOpacity
        style={[styles.retryButton, { borderColor: colors.primary }]}
        onPress={initiatePayment}
      >
        <Text style={[styles.retryText, { color: colors.primary }]}>Tap to Open Checkout</Text>
      </TouchableOpacity>
    </View>
  );
}

// Outer component wraps with the library's PaystackProvider
export default function PaystackCheckoutScreen() {
  const colors = useColors();
  const { config } = usePaystackContext();
  const params = useLocalSearchParams<{ currency?: string }>();
  const currency = (params.currency ?? "NGN") as PaystackCurrency;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top", "bottom"]}>
      <LibPaystackProvider
        publicKey={config.publicKey || "pk_test_placeholder"}
        currency={currency as any}
        defaultChannels={config.channels as any}
      >
        <CheckoutInner />
      </LibPaystackProvider>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 16,
  },
  loadingText: {
    fontSize: 15,
    textAlign: "center",
  },
  amountText: {
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
  },
  retryButton: {
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  retryText: {
    fontSize: 15,
    fontWeight: "600",
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
    textAlign: "center",
  },
  errorText: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
