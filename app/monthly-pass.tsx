import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CheckCircle2, Sparkles, Ticket } from 'lucide-react-native';
import { SubHeader } from '../src/components/SubHeader';
import { useParking } from '../src/context/ParkingContext';
import { COLORS, formatVND, RADIUS, SHADOWS } from '../src/theme';

const MONTHLY_PLANS = [
  {
    id: 'moto-month',
    name: 'Vé tháng Xe máy',
    price: 80000,
    duration: 'Hiệu lực 30 ngày',
    desc: 'Không giới hạn lượt gửi tại Khu A1–A2, Khu B & Hầm KTX.',
    tag: 'Phổ biến nhất',
  },
  {
    id: 'ev-month',
    name: 'Vé tháng Xe máy điện',
    price: 60000,
    duration: 'Hiệu lực 30 ngày',
    desc: 'Ưu đãi sinh viên sử dụng phương tiện xanh tại PTIT.',
    tag: 'Tiết kiệm 25%',
  },
  {
    id: 'semester',
    name: 'Gói Học kỳ (5 tháng)',
    price: 350000,
    duration: 'Hiệu lực 150 ngày',
    desc: 'Trọn gói 1 kỳ học, tiết kiệm 50.000đ so với đăng ký lẻ.',
    tag: 'Khuyên dùng',
  },
];

export default function MonthlyPassScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string }>();
  const {
    balance,
    passType,
    monthlyPlanName,
    monthlyExpiry,
    autoDeduct,
    setAutoDeduct,
    subscribeMonthly,
  } = useParking();

  const [tab, setTab] = useState<'monthly' | 'single'>(
    params.tab === 'single' ? 'single' : 'monthly'
  );
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const handleBuy = (name: string, price: number, duration: string) => {
    const ok = subscribeMonthly(name, price, duration);
    if (ok) {
      setMessage({
        ok: true,
        text: `Đã kích hoạt ${name} thành công! Ra vào cổng tự động 0đ.`,
      });
    } else {
      setMessage({
        ok: false,
        text: `Số dư Ví PTIT (${formatVND(balance)}) chưa đủ. Hãy nạp thêm tiền trước.`,
      });
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <SubHeader kicker="VÍ GỬI XE PTIT" title="Gói vé gửi xe" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.segmentWrap}>
          <Pressable
            onPress={() => setTab('monthly')}
            style={[styles.segBtn, tab === 'monthly' && styles.segBtnActive]}
          >
            <Text style={[styles.segText, tab === 'monthly' && styles.segTextActive]}>
              Vé tháng
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setTab('single')}
            style={[styles.segBtn, tab === 'single' && styles.segBtnActive]}
          >
            <Text style={[styles.segText, tab === 'single' && styles.segTextActive]}>
              Vé lượt
            </Text>
          </Pressable>
        </View>

        {message && (
          <View style={[styles.alertBox, message.ok ? styles.alertOk : styles.alertErr]}>
            <CheckCircle2 size={18} color={message.ok ? COLORS.green : COLORS.crimson} />
            <Text style={[styles.alertText, { color: message.ok ? COLORS.green : COLORS.crimson }]}>
              {message.text}
            </Text>
          </View>
        )}

        {tab === 'monthly' ? (
          <View style={{ gap: 12 }}>
            {passType === 'monthly' && monthlyPlanName && (
              <View style={styles.activeCard}>
                <Sparkles size={18} color="#86EFAC" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.activeTitle}>Đang kích hoạt: {monthlyPlanName}</Text>
                  <Text style={styles.activeSub}>{monthlyExpiry} · Qua cổng miễn phí 0đ</Text>
                </View>
              </View>
            )}

            {MONTHLY_PLANS.map((plan) => (
              <View key={plan.id} style={styles.planCard}>
                <View style={styles.planTop}>
                  <View style={{ flex: 1 }}>
                    <View style={styles.tagPill}>
                      <Text style={styles.tagText}>{plan.tag}</Text>
                    </View>
                    <Text style={styles.planName}>{plan.name}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.planPrice}>{formatVND(plan.price)}</Text>
                    <Text style={styles.planDur}>{plan.duration}</Text>
                  </View>
                </View>

                <Text style={styles.planDesc}>{plan.desc}</Text>

                <Pressable
                  onPress={() => handleBuy(plan.name, plan.price, plan.duration)}
                  style={({ pressed }) => [styles.buyBtn, pressed && { opacity: 0.88 }]}
                >
                  <Text style={styles.buyBtnText}>Đăng ký bằng Ví PTIT</Text>
                </Pressable>
              </View>
            ))}

            {balance < 80000 && (
              <Pressable onPress={() => router.push('/topup')} style={styles.topupLink}>
                <Text style={styles.topupLinkText}>+ Nạp thêm tiền vào Ví PTIT</Text>
              </Pressable>
            )}
          </View>
        ) : (
          <View style={styles.planCard}>
            <View style={styles.singleHeader}>
              <View style={styles.singleIcon}>
                <Ticket size={22} color={COLORS.crimson} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.planName}>Vé gửi xe theo lượt</Text>
                <Text style={styles.planDur}>Áp dụng mặc định khi chưa đăng ký vé tháng</Text>
              </View>
            </View>

            <View style={styles.feeTable}>
              <View style={styles.feeRow}>
                <Text style={styles.feeLabel}>Gửi ban ngày (06:00 – 18:00)</Text>
                <Text style={styles.feeVal}>5.000 VNĐ / lượt</Text>
              </View>
              <View style={styles.feeRow}>
                <Text style={styles.feeLabel}>Gửi buổi tối (18:00 – 22:00)</Text>
                <Text style={styles.feeVal}>5.000 VNĐ / lượt</Text>
              </View>
              <View style={styles.feeRow}>
                <Text style={styles.feeLabel}>Ra vào nhanh dưới 15 phút</Text>
                <Text style={[styles.feeVal, { color: COLORS.green }]}>Miễn phí</Text>
              </View>
            </View>

            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>Tự động trừ phí khi ra cổng</Text>
                <Text style={styles.toggleSub}>
                  Không cần xác nhận thủ công, barrier tự nâng trong 3 giây.
                </Text>
              </View>
              <Switch
                value={autoDeduct}
                onValueChange={setAutoDeduct}
                trackColor={{ false: COLORS.borderStrong, true: COLORS.navy }}
                thumbColor={COLORS.white}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingHorizontal: 20, paddingBottom: 28, gap: 16 },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceMuted,
    padding: 4,
    borderRadius: RADIUS.md,
    gap: 6,
  },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.sm, alignItems: 'center' },
  segBtnActive: { backgroundColor: COLORS.navy },
  segText: { fontSize: 13.5, fontWeight: '700', color: COLORS.textMuted },
  segTextActive: { color: COLORS.white },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
    borderRadius: RADIUS.md,
  },
  alertOk: { backgroundColor: COLORS.greenBg },
  alertErr: { backgroundColor: COLORS.crimsonSoft },
  alertText: { flex: 1, fontSize: 12.5, fontWeight: '700', lineHeight: 17 },
  activeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.lg,
    padding: 15,
  },
  activeTitle: { color: COLORS.white, fontSize: 14, fontWeight: '800' },
  activeSub: { color: '#CBD5E1', fontSize: 12, marginTop: 2 },
  planCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
    ...SHADOWS.card,
  },
  planTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  tagPill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.crimsonSoft,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 6,
  },
  tagText: { fontSize: 10.5, fontWeight: '700', color: COLORS.crimson },
  planName: { fontSize: 16.5, fontWeight: '800', color: COLORS.navy },
  planPrice: { fontSize: 17, fontWeight: '800', color: COLORS.crimson },
  planDur: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },
  planDesc: { fontSize: 13, color: COLORS.textBody, lineHeight: 18 },
  buyBtn: {
    backgroundColor: COLORS.navy,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  buyBtnText: { color: COLORS.white, fontSize: 13.5, fontWeight: '700' },
  topupLink: { alignItems: 'center', paddingVertical: 8 },
  topupLinkText: { color: COLORS.crimson, fontWeight: '800', fontSize: 14 },
  singleHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  singleIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.crimsonSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feeTable: {
    backgroundColor: COLORS.infoBg,
    borderRadius: RADIUS.md,
    padding: 14,
    gap: 10,
  },
  feeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  feeLabel: { fontSize: 13, color: COLORS.textBody },
  feeVal: { fontSize: 13.5, fontWeight: '800', color: COLORS.navy },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  toggleTitle: { fontSize: 14, fontWeight: '700', color: COLORS.navy },
  toggleSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
});
