import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowDown, ArrowUp, ChevronRight, FileText, Plus, Ticket } from 'lucide-react-native';
import { AppHeader } from '../../src/components/AppHeader';
import { InfoBanner } from '../../src/components/InfoBanner';
import { useParking } from '../../src/context/ParkingContext';
import { COLORS, formatVND, RADIUS, SHADOWS } from '../../src/theme';

export default function WalletScreen() {
  const router = useRouter();
  const { balance, passType, monthlyPlanName, transactions } = useParking();

  const recent = transactions.slice(0, 4);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader
        kicker="PTIT  /  GỬI XE THÔNG MINH"
        title="Ví gửi xe PTIT"
        badgeText="02"
        onBadgePress={() => router.push('/gate-demo')}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Balance Hero Card */}
        <View style={styles.balanceCard}>
          <View style={styles.balanceTop}>
            <Text style={styles.balanceLabel}>SỐ DƯ KHẢ DỤNG</Text>
            <View style={styles.walletPill}>
              <Text style={styles.walletPillText}>VÍ PTIT</Text>
            </View>
          </View>

          <View style={styles.balanceRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.balanceValue}>{formatVND(balance)}</Text>
              <Text style={styles.balanceSub}>Dùng để thanh toán phí gửi xe</Text>
            </View>

            <Pressable
              onPress={() => router.push('/topup')}
              style={({ pressed }) => [styles.topUpBtn, pressed && { opacity: 0.88 }]}
            >
              <Plus size={16} color={COLORS.navy} strokeWidth={2.6} />
              <Text style={styles.topUpBtnText}>Nạp tiền</Text>
            </Pressable>
          </View>
        </View>

        {/* Parking Passes Section */}
        <View>
          <Text style={styles.sectionTitle}>Vé gửi xe</Text>
          <View style={styles.passRow}>
            <Pressable
              onPress={() => router.push('/monthly-pass?tab=monthly')}
              style={({ pressed }) => [
                styles.passCard,
                passType === 'monthly' && styles.passCardActive,
                pressed && { opacity: 0.88 },
              ]}
            >
              <View style={styles.passCardTop}>
                <View style={[styles.passIconBox, { backgroundColor: '#EEF2F8' }]}>
                  <FileText size={19} color={COLORS.navy} strokeWidth={2} />
                </View>
                <ChevronRight size={17} color={COLORS.textLight} />
              </View>
              <Text style={styles.passTitle}>Vé tháng</Text>
              <Text style={styles.passSub}>
                {passType === 'monthly' && monthlyPlanName
                  ? `Đang dùng · ${monthlyPlanName}`
                  : 'Đăng ký theo tháng'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/monthly-pass?tab=single')}
              style={({ pressed }) => [
                styles.passCard,
                passType === 'single' && styles.passCardActive,
                pressed && { opacity: 0.88 },
              ]}
            >
              <View style={styles.passCardTop}>
                <View style={[styles.passIconBox, { backgroundColor: COLORS.crimsonSoft }]}>
                  <Ticket size={19} color={COLORS.crimson} strokeWidth={2} />
                </View>
                <ChevronRight size={17} color={COLORS.textLight} />
              </View>
              <Text style={styles.passTitle}>Vé lượt</Text>
              <Text style={styles.passSub}>Thanh toán từng lượt</Text>
            </Pressable>
          </View>
        </View>

        {/* Recent Transactions */}
        <View>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Giao dịch gần đây</Text>
            <Pressable onPress={() => router.push('/transactions')}>
              <Text style={styles.seeAllText}>Xem tất cả</Text>
            </Pressable>
          </View>

          <View style={styles.txCard}>
            {recent.map((tx, idx) => {
              const isCredit = tx.amount > 0;
              return (
                <Pressable
                  key={tx.id}
                  onPress={() => router.push(`/transactions?selected=${tx.id}`)}
                  style={({ pressed }) => [
                    styles.txRow,
                    idx < recent.length - 1 && styles.txDivider,
                    pressed && { backgroundColor: COLORS.bg },
                  ]}
                >
                  <View
                    style={[
                      styles.txIconCircle,
                      { backgroundColor: isCredit ? COLORS.greenBg : COLORS.crimsonSoft },
                    ]}
                  >
                    {isCredit ? (
                      <ArrowDown size={17} color={COLORS.green} strokeWidth={2.4} />
                    ) : (
                      <ArrowUp size={17} color={COLORS.crimson} strokeWidth={2.4} />
                    )}
                  </View>

                  <View style={styles.txInfo}>
                    <Text style={styles.txTitle}>{tx.title}</Text>
                    <Text style={styles.txSub}>{tx.subtitle}</Text>
                  </View>

                  <View style={styles.txRight}>
                    <Text
                      style={[
                        styles.txAmount,
                        { color: isCredit ? COLORS.green : COLORS.textPrimary },
                      ]}
                    >
                      {isCredit ? '+' : '−'}
                      {formatVND(tx.amount)}
                    </Text>
                    <Text style={styles.txTime}>{tx.time}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Info Banner */}
        <InfoBanner
          title="Thanh toán tự động"
          subtitle="Phí gửi xe được trừ khi bạn ra cổng."
          icon="info"
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 18,
  },
  balanceCard: {
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.xl,
    padding: 20,
    ...SHADOWS.floating,
  },
  balanceTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  balanceLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#CBD5E1',
    letterSpacing: 0.9,
  },
  walletPill: {
    backgroundColor: COLORS.navyPill,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  walletPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.6,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  balanceValue: {
    fontSize: 27,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -0.5,
  },
  balanceSub: {
    fontSize: 12.5,
    color: '#CBD5E1',
    marginTop: 5,
  },
  topUpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  topUpBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.navy,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  seeAllText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.navy,
    marginBottom: 10,
  },
  passRow: {
    flexDirection: 'row',
    gap: 12,
  },
  passCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  passCardActive: {
    borderColor: '#C5D3E6',
  },
  passCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  passIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  passSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 3,
  },
  txCard: {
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
  txDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F7',
  },
  txIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txInfo: {
    flex: 1,
  },
  txTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  txSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  txRight: {
    alignItems: 'flex-end',
  },
  txAmount: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  txTime: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
