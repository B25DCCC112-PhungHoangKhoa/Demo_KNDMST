import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { ArrowDown, ArrowUp, CheckCircle2, Receipt, X } from 'lucide-react-native';
import { SubHeader } from '../src/components/SubHeader';
import { Transaction, useParking } from '../src/context/ParkingContext';
import { COLORS, formatVND, RADIUS, SHADOWS } from '../src/theme';

type Filter = 'all' | 'parking' | 'topup' | 'pass';

export default function TransactionsScreen() {
  const params = useLocalSearchParams<{ selected?: string }>();
  const { transactions, student } = useParking();
  const [filter, setFilter] = useState<Filter>('all');
  const [receipt, setReceipt] = useState<Transaction | null>(() => {
    if (!params.selected) return null;
    return transactions.find((t) => t.id === params.selected) ?? null;
  });

  const filtered = useMemo(() => {
    if (filter === 'all') return transactions;
    return transactions.filter((t) => t.category === filter);
  }, [transactions, filter]);

  const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'Tất cả' },
    { id: 'parking', label: 'Gửi xe' },
    { id: 'topup', label: 'Nạp tiền' },
    { id: 'pass', label: 'Vé tháng' },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <SubHeader kicker="VÍ GỬI XE PTIT" title="Lịch sử giao dịch" />

      <View style={styles.filterRow}>
        {filters.map((f) => (
          <Pressable
            key={f.id}
            onPress={() => setFilter(f.id)}
            style={[styles.filterChip, filter === f.id && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, filter === f.id && styles.filterTextActive]}>
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          {filtered.length === 0 ? (
            <View style={{ padding: 24, alignItems: 'center' }}>
              <Text style={{ color: COLORS.textMuted, fontSize: 13.5 }}>Chưa có giao dịch thuộc mục này.</Text>
            </View>
          ) : (
            filtered.map((tx, idx) => {
              const isCredit = tx.amount > 0;
              return (
                <Pressable
                  key={tx.id}
                  onPress={() => setReceipt(tx)}
                  style={({ pressed }) => [
                    styles.txRow,
                    idx < filtered.length - 1 && styles.divider,
                    pressed && { backgroundColor: COLORS.bg },
                  ]}
                >
                  <View
                    style={[
                      styles.iconCircle,
                      { backgroundColor: isCredit ? COLORS.greenBg : COLORS.crimsonSoft },
                    ]}
                  >
                    {isCredit ? (
                      <ArrowDown size={17} color={COLORS.green} strokeWidth={2.4} />
                    ) : (
                      <ArrowUp size={17} color={COLORS.crimson} strokeWidth={2.4} />
                    )}
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.txTitle}>{tx.title}</Text>
                    <Text style={styles.txSub}>{tx.subtitle}</Text>
                  </View>

                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[styles.txAmt, { color: isCredit ? COLORS.green : COLORS.navy }]}>
                      {isCredit ? '+' : '−'}
                      {formatVND(tx.amount)}
                    </Text>
                    <Text style={styles.txTime}>{tx.time}</Text>
                  </View>
                </Pressable>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Digital Receipt Modal */}
      <Modal
        visible={receipt !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setReceipt(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => setReceipt(null)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            {receipt && (
              <>
                <View style={styles.modalTop}>
                  <View style={styles.receiptIcon}>
                    <Receipt size={20} color={COLORS.navy} />
                  </View>
                  <Text style={styles.modalTitle}>Biên lai điện tử</Text>
                  <Pressable onPress={() => setReceipt(null)} style={styles.closeBtn}>
                    <X size={18} color={COLORS.navy} />
                  </Pressable>
                </View>

                <View style={styles.amountHero}>
                  <Text
                    style={[
                      styles.amountHeroText,
                      { color: receipt.amount > 0 ? COLORS.green : COLORS.navy },
                    ]}
                  >
                    {receipt.amount > 0 ? '+' : '−'}
                    {formatVND(receipt.amount)}
                  </Text>
                  <View style={styles.paidPill}>
                    <CheckCircle2 size={13} color={COLORS.green} />
                    <Text style={styles.paidPillText}>Giao dịch thành công</Text>
                  </View>
                </View>

                <View style={styles.metaTable}>
                  <View style={styles.metaRow}>
                    <Text style={styles.metaK}>Mã giao dịch</Text>
                    <Text style={styles.metaV}>{receipt.id.toUpperCase()}</Text>
                  </View>
                  <View style={styles.metaRow}>
                    <Text style={styles.metaK}>Nội dung</Text>
                    <Text style={styles.metaV}>{receipt.title}</Text>
                  </View>
                  <View style={styles.metaRow}>
                    <Text style={styles.metaK}>Thời gian</Text>
                    <Text style={styles.metaV}>
                      {receipt.time} · {receipt.date}
                    </Text>
                  </View>
                  {receipt.zone && (
                    <View style={styles.metaRow}>
                      <Text style={styles.metaK}>Khu vực</Text>
                      <Text style={styles.metaV}>{receipt.zone}</Text>
                    </View>
                  )}
                  {receipt.plate && (
                    <View style={styles.metaRow}>
                      <Text style={styles.metaK}>Biển số</Text>
                      <Text style={styles.metaV}>{receipt.plate}</Text>
                    </View>
                  )}
                  <View style={styles.metaRow}>
                    <Text style={styles.metaK}>Tài khoản S-Link</Text>
                    <Text style={styles.metaV}>
                      {student.name} ({student.msv})
                    </Text>
                  </View>
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.navy,
    borderColor: COLORS.navy,
  },
  filterText: { fontSize: 12.5, fontWeight: '700', color: COLORS.textMuted },
  filterTextActive: { color: COLORS.white },
  content: { paddingHorizontal: 20, paddingBottom: 28 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: '#EEF2F7' },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txTitle: { fontSize: 14.5, fontWeight: '700', color: COLORS.navy },
  txSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  txAmt: { fontSize: 14.5, fontWeight: '800' },
  txTime: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(14, 36, 68, 0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 20,
    gap: 16,
  },
  modalTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  receiptIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.infoBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: { flex: 1, fontSize: 17, fontWeight: '800', color: COLORS.navy },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amountHero: { alignItems: 'center', gap: 6 },
  amountHeroText: { fontSize: 26, fontWeight: '800' },
  paidPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.greenBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  paidPillText: { fontSize: 12, fontWeight: '700', color: COLORS.green },
  metaTable: {
    backgroundColor: COLORS.infoBg,
    borderRadius: RADIUS.md,
    padding: 14,
    gap: 10,
  },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  metaK: { fontSize: 12.5, color: COLORS.textMuted },
  metaV: { fontSize: 12.5, fontWeight: '700', color: COLORS.navy, textAlign: 'right', flex: 1 },
});
