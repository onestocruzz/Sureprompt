/**
 * SurePrompt — Pay Screen
 * Payment form: enter amount, email, and initiate Paystack checkout
 */

import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { usePaystackContext } from "@/lib/paystack/context";
import { useColors } from "@/hooks/use-colors";
import {
  formatAmountInput,
  isValidAmount,
  isValidEmail,
  toSmallestUnit,
} from "@/lib/paystack/utils";
import { CURRENCY_SYMBOLS, PaystackCurrency } from "@/lib/paystack/types";
import { IconSymbol } from "@/components/ui/icon-symbol";

const CURRENCIES: PaystackCurrency[] = ["NGN", "GHS", "ZAR", "USD", "KES"];

export default function PayScreen() {
  const router = useRouter();
  const colors = useColors();
  const { startPayment, config, isConfigured } = usePaystackContext();

  const [amount, setAmount] = useState("");
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  const [currency, setCurrency] = useState<PaystackCurrency>(config.currency ?? "NGN");
  const [isLoading, setIsLoading] = useState(false);

  const handleAmountChange = useCallback((text: string) => {
    setAmount(formatAmountInput(text));
  }, []);

  const handlePay = useCallback(async () => {
    if (!isConfigured) {
      Alert.alert(
        "Setup Required",
        "Please add your Paystack Public Key in Settings before making payments.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Go to Settings", onPress: () => router.push("/(tabs)/settings" as any) },
        ]
      );
      return;
    }

    if (!isValidAmount(amount)) {
      Alert.alert("Invalid Amount", "Please enter a valid payment amount greater than 0.");
      return;
    }

    if (!isValidEmail(email)) {
      Alert.alert("Invalid Email", "Please enter a valid email address for your receipt.");
      return;
    }

    setIsLoading(true);
    try {
      const amountInSmallestUnit = toSmallestUnit(amount, currency);
      const transaction = startPayment({
        amount: amountInSmallestUnit,
        email: email.trim(),
        currency,
        description: description.trim() || undefined,
      });

      router.push({
        pathname: "/payment/checkout" as any,
        params: {
          amount: amountInSmallestUnit.toString(),
          email: email.trim(),
          reference: transaction.reference,
          currency,
          description: description.trim(),
        },
      });
    } catch (err) {
      Alert.alert("Error", "Failed to initiate payment. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [isConfigured, amount, email, description, currency, startPayment, router]);

  const currencySymbol = CURRENCY_SYMBOLS[currency] ?? "";

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>Make a Payment</Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>
              Powered by Paystack — secure & instant
            </Text>
          </View>

          {/* Currency Selector */}
          <Text style={[styles.label, { color: colors.foreground }]}>Currency</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.currencyScroll}
            contentContainerStyle={styles.currencyRow}
          >
            {CURRENCIES.map((c) => (
              <TouchableOpacity
                key={c}
                style={[
                  styles.currencyChip,
                  {
                    backgroundColor: currency === c ? colors.primary : colors.surface,
                    borderColor: currency === c ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setCurrency(c)}
              >
                <Text
                  style={[
                    styles.currencyChipText,
                    { color: currency === c ? "#FFFFFF" : colors.foreground },
                  ]}
                >
                  {CURRENCY_SYMBOLS[c]} {c}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Amount Input */}
          <Text style={[styles.label, { color: colors.foreground }]}>Amount</Text>
          <View style={[styles.amountInputWrapper, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.currencySymbol, { color: colors.primary }]}>{currencySymbol}</Text>
            <TextInput
              style={[styles.amountInput, { color: colors.foreground }]}
              value={amount}
              onChangeText={handleAmountChange}
              placeholder="0.00"
              placeholderTextColor={colors.muted}
              keyboardType="decimal-pad"
              returnKeyType="next"
              maxLength={15}
            />
          </View>

          {/* Email Input */}
          <Text style={[styles.label, { color: colors.foreground }]}>Email Address</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.foreground }]}
            value={email}
            onChangeText={setEmail}
            placeholder="your@email.com"
            placeholderTextColor={colors.muted}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
          />

          {/* Description (Optional) */}
          <Text style={[styles.label, { color: colors.foreground }]}>
            Description{" "}
            <Text style={[styles.optional, { color: colors.muted }]}>(optional)</Text>
          </Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.foreground }]}
            value={description}
            onChangeText={setDescription}
            placeholder="What is this payment for?"
            placeholderTextColor={colors.muted}
            returnKeyType="done"
            maxLength={100}
          />

          {/* Pay Button */}
          <TouchableOpacity
            style={[
              styles.payButton,
              { backgroundColor: isLoading ? colors.muted : colors.success },
            ]}
            onPress={handlePay}
            disabled={isLoading}
            activeOpacity={0.85}
          >
            <IconSymbol name="lock.fill" size={18} color="#FFFFFF" />
            <Text style={styles.payButtonText}>
              {isLoading ? "Preparing..." : `Pay ${currencySymbol}${amount || "0.00"} with Paystack`}
            </Text>
          </TouchableOpacity>

          {/* Security Note */}
          <View style={styles.securityNote}>
            <IconSymbol name="lock.fill" size={14} color={colors.muted} />
            <Text style={[styles.securityText, { color: colors.muted }]}>
              Payments are processed securely by Paystack. Your card details are never stored.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 28,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 4,
  },
  optional: {
    fontWeight: "400",
  },
  currencyScroll: {
    marginBottom: 20,
  },
  currencyRow: {
    flexDirection: "row",
    gap: 8,
    paddingRight: 20,
  },
  currencyChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  currencyChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  amountInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    marginBottom: 20,
    height: 60,
  },
  currencySymbol: {
    fontSize: 22,
    fontWeight: "700",
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 28,
    fontWeight: "700",
    height: "100%",
  },
  input: {
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 20,
  },
  payButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    borderRadius: 16,
    marginTop: 8,
    marginBottom: 16,
  },
  payButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },
  securityNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    paddingHorizontal: 4,
  },
  securityText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
});
