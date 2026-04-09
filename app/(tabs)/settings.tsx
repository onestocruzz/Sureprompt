/**
 * SurePrompt — Settings Screen
 * Configure Paystack public key, currency preference, and app options
 */

import { useCallback, useState } from "react";
import {
  Alert,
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
import { CURRENCY_SYMBOLS, PaystackCurrency } from "@/lib/paystack/types";
import { IconSymbol } from "@/components/ui/icon-symbol";

const CURRENCIES: PaystackCurrency[] = ["NGN", "GHS", "ZAR", "USD", "KES"];

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.muted }]}>{title.toUpperCase()}</Text>
      <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {children}
      </View>
    </View>
  );
}

function SettingsRow({
  icon,
  label,
  value,
  onPress,
  destructive,
  last,
}: {
  icon: string;
  label: string;
  value?: string;
  onPress?: () => void;
  destructive?: boolean;
  last?: boolean;
}) {
  const colors = useColors();
  return (
    <TouchableOpacity
      style={[styles.row, !last && { borderBottomWidth: 0.5, borderBottomColor: colors.border }]}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.rowIcon, { backgroundColor: (destructive ? colors.error : colors.primary) + "22" }]}>
        <IconSymbol name={icon as any} size={18} color={destructive ? colors.error : colors.primary} />
      </View>
      <Text style={[styles.rowLabel, { color: destructive ? colors.error : colors.foreground }]}>
        {label}
      </Text>
      {value ? (
        <Text style={[styles.rowValue, { color: colors.muted }]} numberOfLines={1}>
          {value}
        </Text>
      ) : null}
      {onPress && !destructive && (
        <IconSymbol name="chevron.right" size={16} color={colors.muted} />
      )}
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const colors = useColors();
  const { config, saveKey, saveConfig, clearHistory, isConfigured } = usePaystackContext();

  const [publicKey, setPublicKey] = useState(config.publicKey);
  const [isSavingKey, setIsSavingKey] = useState(false);
  const [keyVisible, setKeyVisible] = useState(false);

  const handleSaveKey = useCallback(async () => {
    const trimmed = publicKey.trim();
    if (!trimmed) {
      Alert.alert("Invalid Key", "Please enter a valid Paystack Public Key.");
      return;
    }
    if (!trimmed.startsWith("pk_")) {
      Alert.alert(
        "Invalid Key Format",
        "Paystack Public Keys start with 'pk_test_' (test) or 'pk_live_' (live). Please check your key."
      );
      return;
    }
    setIsSavingKey(true);
    await saveKey(trimmed);
    setIsSavingKey(false);
    Alert.alert("Saved", "Your Paystack Public Key has been saved successfully.");
  }, [publicKey, saveKey]);

  const handleClearHistory = useCallback(() => {
    Alert.alert(
      "Clear Transaction History",
      "This will permanently delete all your local transaction records. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            await clearHistory();
            Alert.alert("Done", "Transaction history has been cleared.");
          },
        },
      ]
    );
  }, [clearHistory]);

  const handleCurrencyChange = useCallback(
    (currency: PaystackCurrency) => {
      saveConfig({ currency });
    },
    [saveConfig]
  );

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>

        {/* Paystack Configuration */}
        <SettingsSection title="Paystack Configuration">
          <View style={styles.keySection}>
            <View style={styles.keyHeader}>
              <View style={[styles.rowIcon, { backgroundColor: colors.primary + "22" }]}>
                <IconSymbol name="key.fill" size={18} color={colors.primary} />
              </View>
              <View style={styles.keyHeaderText}>
                <Text style={[styles.keyLabel, { color: colors.foreground }]}>Public Key</Text>
                <Text style={[styles.keyHint, { color: colors.muted }]}>
                  {isConfigured ? "Key configured" : "Required to process payments"}
                </Text>
              </View>
              {isConfigured && (
                <View style={[styles.configuredBadge, { backgroundColor: colors.success + "22" }]}>
                  <IconSymbol name="checkmark.circle.fill" size={14} color={colors.success} />
                  <Text style={[styles.configuredText, { color: colors.success }]}>Active</Text>
                </View>
              )}
            </View>

            <View style={[styles.keyInputWrapper, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <TextInput
                style={[styles.keyInput, { color: colors.foreground }]}
                value={publicKey}
                onChangeText={setPublicKey}
                placeholder="pk_test_xxxxxxxxxxxxxxxxxxxx"
                placeholderTextColor={colors.muted}
                secureTextEntry={!keyVisible}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity onPress={() => setKeyVisible((v) => !v)} style={styles.eyeButton}>
                <IconSymbol name={keyVisible ? "lock.fill" : "key.fill"} size={16} color={colors.muted} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.saveKeyButton, { backgroundColor: isSavingKey ? colors.muted : colors.primary }]}
              onPress={handleSaveKey}
              disabled={isSavingKey}
            >
              <Text style={styles.saveKeyButtonText}>
                {isSavingKey ? "Saving..." : "Save Public Key"}
              </Text>
            </TouchableOpacity>

            <Text style={[styles.keyNote, { color: colors.muted }]}>
              Find your public key at dashboard.paystack.com → Settings → API Keys & Webhooks.
              Use test keys (pk_test_...) for development and live keys (pk_live_...) for production.
            </Text>
          </View>
        </SettingsSection>

        {/* Currency Preference */}
        <SettingsSection title="Payment Preferences">
          <View style={styles.currencySection}>
            <Text style={[styles.currencyLabel, { color: colors.foreground }]}>Default Currency</Text>
            <View style={styles.currencyGrid}>
              {CURRENCIES.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.currencyOption,
                    {
                      backgroundColor: config.currency === c ? colors.primary : colors.background,
                      borderColor: config.currency === c ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => handleCurrencyChange(c)}
                >
                  <Text style={[styles.currencySymbolText, { color: config.currency === c ? "#FFFFFF" : colors.muted }]}>
                    {CURRENCY_SYMBOLS[c]}
                  </Text>
                  <Text style={[styles.currencyCode, { color: config.currency === c ? "#FFFFFF" : colors.foreground }]}>
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </SettingsSection>

        {/* Data Management */}
        <SettingsSection title="Data">
          <SettingsRow
            icon="trash.fill"
            label="Clear Transaction History"
            onPress={handleClearHistory}
            destructive
            last
          />
        </SettingsSection>

        {/* About */}
        <SettingsSection title="About">
          <SettingsRow icon="info.circle.fill" label="App Version" value="1.0.0" last />
        </SettingsSection>

        <Text style={[styles.footer, { color: colors.muted }]}>
          SurePrompt uses Paystack for secure payment processing.{"\n"}
          Paystack is PCI-DSS compliant and supports 100+ payment methods.
        </Text>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    paddingBottom: 48,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 4,
  },
  sectionCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  rowLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
  rowValue: {
    fontSize: 14,
    maxWidth: 120,
  },
  keySection: {
    padding: 16,
    gap: 12,
  },
  keyHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  keyHeaderText: {
    flex: 1,
  },
  keyLabel: {
    fontSize: 15,
    fontWeight: "600",
  },
  keyHint: {
    fontSize: 12,
    marginTop: 2,
  },
  configuredBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  configuredText: {
    fontSize: 11,
    fontWeight: "700",
  },
  keyInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    height: 48,
  },
  keyInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "monospace",
  },
  eyeButton: {
    padding: 4,
  },
  saveKeyButton: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  saveKeyButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  keyNote: {
    fontSize: 12,
    lineHeight: 18,
  },
  currencySection: {
    padding: 16,
  },
  currencyLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 12,
  },
  currencyGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  currencyOption: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    minWidth: 64,
  },
  currencySymbolText: {
    fontSize: 16,
    fontWeight: "700",
  },
  currencyCode: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
  footer: {
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 8,
  },
});
