/**
 * SurePrompt — Home Screen
 * Dashboard with quick pay action and recent transactions summary
 */

import { useRouter } from "expo-router";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { usePaystackContext } from "@/lib/paystack/context";
import { useColors } from "@/hooks/use-colors";
import { formatAmount, formatDate, getStatusColor, getStatusLabel } from "@/lib/paystack/utils";
import { PaystackTransaction } from "@/lib/paystack/types";
import { IconSymbol } from "@/components/ui/icon-symbol";

function TransactionItem({ item }: { item: PaystackTransaction }) {
  const colors = useColors();
  const statusColor = getStatusColor(item.status);

  return (
    <View style={[styles.txItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.txIcon, { backgroundColor: statusColor + "22" }]}>
        <IconSymbol
          name={item.status === "success" ? "checkmark.circle.fill" : item.status === "failed" ? "xmark.circle.fill" : "clock.fill"}
          size={20}
          color={statusColor}
        />
      </View>
      <View style={styles.txDetails}>
        <Text style={[styles.txRef, { color: colors.foreground }]} numberOfLines={1}>
          {item.reference}
        </Text>
        <Text style={[styles.txDate, { color: colors.muted }]}>
          {formatDate(item.createdAt)}
        </Text>
      </View>
      <View style={styles.txRight}>
        <Text style={[styles.txAmount, { color: colors.foreground }]}>
          {formatAmount(item.amount, item.currency)}
        </Text>
        <Text style={[styles.txStatus, { color: statusColor }]}>
          {getStatusLabel(item.status)}
        </Text>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const { transactions, isConfigured } = usePaystackContext();

  const successCount = transactions.filter((t) => t.status === "success").length;
  const totalPaid = transactions
    .filter((t) => t.status === "success")
    .reduce((sum, t) => sum + t.amount, 0);

  const recentTransactions = transactions.slice(0, 5);

  return (
    <ScreenContainer>
      <FlatList
        data={recentTransactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TransactionItem item={item} />}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            {/* Header */}
            <View style={styles.header}>
              <View>
                <Text style={[styles.greeting, { color: colors.muted }]}>Welcome to</Text>
                <Text style={[styles.appName, { color: colors.foreground }]}>SurePrompt</Text>
              </View>
              <View style={[styles.shieldBadge, { backgroundColor: colors.primary + "22" }]}>
                <IconSymbol name="lock.fill" size={20} color={colors.primary} />
              </View>
            </View>

            {/* Stats Cards */}
            <View style={styles.statsRow}>
              <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.statValue, { color: colors.primary }]}>
                  {successCount}
                </Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>Payments</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.statValue, { color: colors.success }]} numberOfLines={1}>
                  {totalPaid > 0 ? formatAmount(totalPaid, "NGN") : "₦0.00"}
                </Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>Total Paid</Text>
              </View>
            </View>

            {/* Pay Now CTA */}
            <TouchableOpacity
              style={[styles.payButton, { backgroundColor: colors.primary }]}
              onPress={() => router.push("/(tabs)/pay" as any)}
              activeOpacity={0.85}
            >
              <IconSymbol name="creditcard.fill" size={22} color="#FFFFFF" />
              <Text style={styles.payButtonText}>Pay Now</Text>
            </TouchableOpacity>

            {!isConfigured && (
              <TouchableOpacity
                style={[styles.warningBanner, { backgroundColor: colors.warning + "22", borderColor: colors.warning }]}
                onPress={() => router.push("/(tabs)/settings" as any)}
              >
                <IconSymbol name="exclamationmark.triangle.fill" size={18} color={colors.warning} />
                <Text style={[styles.warningText, { color: colors.warning }]}>
                  Add your Paystack Public Key in Settings to enable payments
                </Text>
              </TouchableOpacity>
            )}

            {/* Recent Transactions Header */}
            {recentTransactions.length > 0 && (
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  Recent Transactions
                </Text>
                <TouchableOpacity onPress={() => router.push("/(tabs)/history" as any)}>
                  <Text style={[styles.seeAll, { color: colors.primary }]}>See All</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <IconSymbol name="creditcard.fill" size={48} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No Transactions Yet</Text>
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              Make your first payment to get started
            </Text>
          </View>
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: 20,
    paddingBottom: 32,
    flexGrow: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  greeting: {
    fontSize: 14,
    fontWeight: "400",
  },
  appName: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  shieldBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "500",
  },
  payButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    borderRadius: 16,
    marginBottom: 16,
  },
  payButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  warningBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 18,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  seeAll: {
    fontSize: 14,
    fontWeight: "600",
  },
  txItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  txIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  txDetails: {
    flex: 1,
    gap: 3,
  },
  txRef: {
    fontSize: 13,
    fontWeight: "600",
  },
  txDate: {
    fontSize: 11,
  },
  txRight: {
    alignItems: "flex-end",
    gap: 3,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: "700",
  },
  txStatus: {
    fontSize: 11,
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
});
