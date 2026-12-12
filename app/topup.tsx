import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Check, CheckCircle2, Landmark, QrCode, Smartphone } from 'lucide-react-native';
import { SubHeader } from '../src/components/SubHeader';
import { useParking } from '../src/context/ParkingContext';
import { COLORS, formatVND, RADIUS, SHADOWS } from '../src/theme';

const AMOUNTS = [50000, 100000, 200000, 500000];
const METHODS = [
  { id: 'VietQR Ngân hàng', sub: 'Quét mã QR miễn phí · Tự động cộng sau 2s', icon: QrCode },
  { id: 'Ví MoMo', sub: 'Liên kết nhanh với tài khoản S-Link', icon: Smartphone },
  { id: 'BIDV / Techcombank', sub: 'Thẻ sinh viên liên kết ngân hàng PTIT', icon: Landmark },
];

export default function TopUpScreen() {
  const router = useRouter();
  const { balance, topUp } = useParking();
  const [selectedAmount, setSelectedAmount] = useState(100000);
  const [selectedMethod, setSelectedMethod] = useState(METHODS[0].id);
  const [done, setDone] = useState(false);

  const handleConfirm = () => {
    topUp(selectedAmount, selectedMethod);
    setDone(true);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <SubHeader kicker="VÍ GỬI XE PTIT" title="Nạp tiền vào ví" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.currentBox}>
          <Text style={styles.currentLabel}>Số dư hiện tại</Text>
          <Text style={styles.currentVal}>{formatVND(balance)}</Text>
        </View>

        {done ? (
          <View style={styles.doneCard}>
            <CheckCircle2 size={46} color={COLORS.green} strokeWidth={2.2} />
            <Text style={styles.doneTitle}>Nạp tiền thành công!</Text>
            <Text style={styles.doneSub}>
              +{formatVND(selectedAmount)} đã được cộng vào Ví gửi xe PTIT qua {selectedMethod}.
            </Text>
            <Pressable
              onPress={() => router.back()}
              style={styles.doneBtn}
            >
              <Text style={styles.doneBtnText}>Quay lại Ví gửi xe</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Chọn mệnh giá nạp</Text>
              <View style={styles.grid}>
                {AMOUNTS.map((amt) => {
                  const active = selectedAmount === amt;
                  return (
                    <Pressable
                      key={amt}
                      onPress={() => setSelectedAmount(amt)}
                      style={[styles.amtBtn, active && styles.amtBtnActive]}
                    >
                      <Text style={[styles.amtText, active && styles.amtTextActive]}>
                        {formatVND(amt)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Phương thức thanh toán</Text>
              <View style={{ gap: 10 }}>
                {METHODS.map((m) => {
                  const Icon = m.icon;
                  const active = selectedMethod === m.id;
                  return (
                    <Pressable
                      key={m.id}
                      onPress={() => setSelectedMethod(m.id)}
                      style={[styles.methodRow, active && styles.methodRowActive]}
                    >
                      <View style={styles.methodIcon}>
                        <Icon size={18} color={COLORS.navy} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.methodName}>{m.id}</Text>
                        <Text style={styles.methodSub}>{m.sub}</Text>
                      </View>
                      <View style={[styles.radio, active && styles.radioActive]}>
                        {active && <Check size={12} color={COLORS.white} strokeWidth={3} />}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Pressable
              onPress={handleConfirm}
              style={({ pressed }) => [styles.confirmBtn, pressed && { opacity: 0.88 }]}
            >
              <Text style={styles.confirmBtnText}>
                Xác nhận nạp {formatVND(selectedAmount)}
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingHorizontal: 20, paddingBottom: 28, gap: 16 },
  currentBox: {
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.lg,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  currentLabel: { color: '#CBD5E1', fontSize: 13, fontWeight: '600' },
  currentVal: { color: COLORS.white, fontSize: 19, fontWeight: '800' },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
    ...SHADOWS.card,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  amtBtn: {
    width: '48%',
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
  },
  amtBtnActive: {
    backgroundColor: COLORS.navy,
    borderColor: COLORS.navy,
  },
  amtText: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  amtTextActive: { color: COLORS.white },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1.2,
    borderColor: COLORS.border,
  },
  methodRowActive: {
    borderColor: COLORS.navy,
    backgroundColor: '#F5F8FC',
  },
  methodIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.infoBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodName: { fontSize: 14, fontWeight: '700', color: COLORS.navy },
  methodSub: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  confirmBtn: {
    backgroundColor: COLORS.navy,
    paddingVertical: 16,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  confirmBtnText: { color: COLORS.white, fontSize: 15, fontWeight: '800' },
  doneCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 26,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  doneTitle: { fontSize: 19, fontWeight: '800', color: COLORS.navy },
  doneSub: { fontSize: 13.5, color: COLORS.textMuted, textAlign: 'center', lineHeight: 20 },
  doneBtn: {
    marginTop: 8,
    backgroundColor: COLORS.navy,
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
  },
  doneBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
});
