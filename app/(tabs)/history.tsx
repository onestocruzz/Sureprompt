/**
 * SurePrompt — Transaction History Screen
 * Full list of all past Paystack transactions with status badges
 */

import { useCallback, useState } from "react";
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { usePaystackContext } from "@/lib/paystack/context";
import { useColors } from "@/hooks/use-colors";
import { formatAmount, formatDate, getStatusColor, getStatusLabel } from "@/lib/paystack/utils";
import { PaystackTransaction, TransactionStatus } from "@/lib/paystack/types";
import { IconSymbol } from "@/components/ui/icon-symbol";

const STATUS_FILTERS: Array<TransactionStatus | "all"> = ["all", "success", "failed", "pending", "abandoned"];

function StatusBadge({ status }: { status: TransactionStatus }) {
  const color = getStatusColor(status);
  return (
    <View style={[styles.badge, { backgroundColor: color + "22" }]}>
      <Text style={[styles.badgeText, { color }]}>{getStatusLabel(status)}</Text>
    </View>
  );
}

function TransactionCard({ item }: { item: PaystackTransaction }) {
  const colors = useColors();
  const statusColor = getStatusColor(item.status);

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.cardTop}>
        <View style={[styles.iconCircle, { backgroundColor: statusColor + "22" }]}>
          <IconSymbol
            name={
              item.status === "success"
                ? "checkmark.circle.fill"
                : item.status === "failed"
                ? "xmark.circle.fill"
                : "clock.fill"
            }
            size={22}
            color={statusColor}
          />
        </View>
        <View style={styles.cardInfo}>
          <Text style={[styles.cardAmount, { color: colors.foreground }]}>
            {formatAmount(item.amount, item.currency)}
          </Text>
          <Text style={[styles.cardRef, { color: colors.muted }]} numberOfLines={1}>
            Ref: {item.reference}
          </Text>
        </View>
        <StatusBadge status={item.status} />
      </View>

      <View style={[styles.cardDivider, { backgroundColor: colors.border }]} />

      <View style={styles.cardBottom}>
        <View style={styles.cardMeta}>
          <IconSymbol name="person.fill" size={12} color={colors.muted} />
          <Text style={[styles.cardMetaText, { color: colors.muted }]}>{item.email}</Text>
        </View>
        <Text style={[styles.cardDate, { color: colors.muted }]}>
          {formatDate(item.createdAt)}
        </Text>
      </View>

      {item.description ? (
        <Text style={[styles.cardDesc, { color: colors.muted }]} numberOfLines={1}>
          {item.description}
        </Text>
      ) : null}
    </View>
  );
}

export default function HistoryScreen() {
  const colors = useColors();
  const { transactions, isLoadingTransactions, refreshTransactions } = usePaystackContext();
  const [activeFilter, setActiveFilter] = useState<TransactionStatus | "all">("all");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const filtered =
    activeFilter === "all"
      ? transactions
      : transactions.filter((t) => t.status === activeFilter);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await refreshTransactions();
    setIsRefreshing(false);
  }, [refreshTransactions]);

  return (
    <ScreenContainer>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TransactionCard item={item} />}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <Text style={[styles.title, { color: colors.foreground }]}>Transaction History</Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>
              {transactions.length} total transaction{transactions.length !== 1 ? "s" : ""}
            </Text>

            {/* Filter Chips */}
            <FlatList
              horizontal
              data={STATUS_FILTERS}
              keyExtractor={(item) => item}
              showsHorizontalScrollIndicator={false}
              style={styles.filterScroll}
              contentContainerStyle={styles.filterRow}
              renderItem={({ item: filter }) => (
                <TouchableOpacity
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: activeFilter === filter ? colors.primary : colors.surface,
                      borderColor: activeFilter === filter ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setActiveFilter(filter)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      { color: activeFilter === filter ? "#FFFFFF" : colors.foreground },
                    ]}
                  >
                    {filter === "all" ? "All" : getStatusLabel(filter as TransactionStatus)}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <IconSymbol name="doc.text.fill" size={48} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              {activeFilter === "all" ? "No Transactions Yet" : `No ${getStatusLabel(activeFilter as TransactionStatus)} Transactions`}
            </Text>
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              {activeFilter === "all"
                ? "Your payment history will appear here"
                : "Try a different filter to see other transactions"}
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
    paddingBottom: 40,
    flexGrow: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 16,
  },
  filterScroll: {
    marginBottom: 20,
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    paddingRight: 20,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  cardInfo: {
    flex: 1,
    gap: 3,
  },
  cardAmount: {
    fontSize: 18,
    fontWeight: "700",
  },
  cardRef: {
    fontSize: 12,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  cardDivider: {
    height: 0.5,
    marginBottom: 10,
  },
  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flex: 1,
  },
  cardMetaText: {
    fontSize: 12,
    flex: 1,
  },
  cardDate: {
    fontSize: 11,
  },
  cardDesc: {
    fontSize: 12,
    marginTop: 6,
    fontStyle: "italic",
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
