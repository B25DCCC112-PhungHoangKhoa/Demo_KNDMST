import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BatteryLow, CheckCircle2, CloudOff, CreditCard, RefreshCw, ShieldCheck, WifiOff } from 'lucide-react-native';
import { SubHeader } from '../src/components/SubHeader';
import { DynamicQRCode } from '../src/components/DynamicQRCode';
import { InfoBanner } from '../src/components/InfoBanner';
import { useParking } from '../src/context/ParkingContext';
import { COLORS, RADIUS, SHADOWS } from '../src/theme';

export default function OfflineQrScreen() {
  const {
    student,
    activeVehicle,
    qrSeed,
    qrSecondsLeft,
    totpCode,
    forceRefreshQr,
  } = useParking();

  const [mode, setMode] = useState<'totp' | 'card'>('totp');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <SubHeader kicker="NÂNG CẤP V2 · KHÔNG CẦN 4G" title="Chế độ Offline QR" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Offline status badge */}
        <View style={styles.offlineBanner}>
          <WifiOff size={18} color={COLORS.green} strokeWidth={2.2} />
          <View style={{ flex: 1 }}>
            <Text style={styles.offlineBannerTitle}>Hoạt động độc lập không cần Internet</Text>
            <Text style={styles.offlineBannerSub}>
              Mã TOTP được sinh trực tiếp trên máy (tương tự Smart OTP ngân hàng) — dùng tốt dưới hầm KTX.
            </Text>
          </View>
        </View>

        {/* Switcher between Offline QR & Student ID NFC Backup */}
        <View style={styles.segmentWrap}>
          <Pressable
            onPress={() => setMode('totp')}
            style={[styles.segmentBtn, mode === 'totp' && styles.segmentBtnActive]}
          >
            <CloudOff size={15} color={mode === 'totp' ? COLORS.white : COLORS.textMuted} />
            <Text style={[styles.segmentText, mode === 'totp' && styles.segmentTextActive]}>
              Offline QR (TOTP)
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setMode('card')}
            style={[styles.segmentBtn, mode === 'card' && styles.segmentBtnActive]}
          >
            <CreditCard size={15} color={mode === 'card' ? COLORS.white : COLORS.textMuted} />
            <Text style={[styles.segmentText, mode === 'card' && styles.segmentTextActive]}>
              Thẻ SV dự phòng
            </Text>
          </Pressable>
        </View>

        {mode === 'totp' ? (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.cardLabel}>MÃ TOTP NGOẠI TUYẾN</Text>
              <View style={styles.readyBadge}>
                <ShieldCheck size={13} color={COLORS.green} strokeWidth={2.4} />
                <Text style={styles.readyText}>Đang bật Offline</Text>
              </View>
            </View>

            <View style={{ alignItems: 'center', marginVertical: 10 }}>
              <DynamicQRCode seed={qrSeed + 777} size={208} offline />
            </View>

            <View style={styles.totpBox}>
              <Text style={styles.totpLabel}>MÃ XÁC THỰC DỰ PHÒNG (6 SỐ)</Text>
              <Text style={styles.totpDigits}>{totpCode}</Text>
              <Text style={styles.totpTimer}>Tự đổi mã sau {qrSecondsLeft} giây · Biển số {activeVehicle.plate}</Text>
            </View>

            <Pressable
              onPress={forceRefreshQr}
              style={({ pressed }) => [styles.refreshBtn, pressed && { opacity: 0.85 }]}
            >
              <RefreshCw size={15} color={COLORS.navy} strokeWidth={2.3} />
              <Text style={styles.refreshBtnText}>Tạo mã Offline mới ngay</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.studentCard}>
            <View style={styles.studentCardHeader}>
              <View>
                <Text style={styles.scInst}>HỌC VIỆN CÔNG NGHỆ BƯU CHÍNH VIỄN THÔNG</Text>
                <Text style={styles.scTitle}>THẺ SINH VIÊN DỰ PHÒNG (NFC)</Text>
              </View>
              <View style={styles.scP}>
                <Text style={styles.scPText}>P</Text>
              </View>
            </View>

            <View style={styles.scBody}>
              <Text style={styles.scName}>{student.name}</Text>
              <Text style={styles.scMeta}>MSV: {student.msv} · Lớp {student.className}</Text>
              <Text style={styles.scMeta}>Khoa {student.faculty}</Text>
            </View>

            <View style={styles.scFooter}>
              <View style={styles.scPlatePill}>
                <CheckCircle2 size={14} color="#86EFAC" />
                <Text style={styles.scPlateText}>Khớp biển số: {activeVehicle.plate}</Text>
              </View>
              <View style={styles.batteryNote}>
                <BatteryLow size={15} color="#FDE68A" />
                <Text style={styles.batteryText}>Dùng khi hết pin điện thoại</Text>
              </View>
            </View>
          </View>
        )}

        <InfoBanner
          title="Khi điện thoại hết pin hoàn toàn"
          subtitle="Chạm trực tiếp Thẻ sinh viên PTIT vật lý vào đầu đọc NFC phụ tại cổng để đồng bộ cùng tài khoản Ví PTIT."
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingHorizontal: 20, paddingBottom: 28, gap: 16 },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: COLORS.greenBg,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: '#CBEFD8',
  },
  offlineBannerTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.green,
  },
  offlineBannerSub: {
    fontSize: 12,
    color: '#166534',
    marginTop: 3,
    lineHeight: 17,
  },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceMuted,
    padding: 4,
    borderRadius: RADIUS.md,
    gap: 6,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
  },
  segmentBtnActive: {
    backgroundColor: COLORS.navy,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  segmentTextActive: {
    color: COLORS.white,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  cardLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 0.8,
  },
  readyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.greenBg,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  readyText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.green,
  },
  totpBox: {
    backgroundColor: COLORS.infoBg,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  totpLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 0.7,
  },
  totpDigits: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.navy,
    letterSpacing: 4,
    marginVertical: 4,
  },
  totpTimer: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  refreshBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
  },
  refreshBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.navy,
  },
  studentCard: {
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.xl,
    padding: 20,
    gap: 16,
    ...SHADOWS.floating,
  },
  studentCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scInst: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 0.6,
  },
  scTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#F87171',
    marginTop: 3,
  },
  scP: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.crimson,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scPText: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '700',
  },
  scBody: {
    gap: 4,
  },
  scName: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.white,
  },
  scMeta: {
    fontSize: 13,
    color: '#CBD5E1',
  },
  scFooter: {
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.navyLight,
    paddingTop: 14,
  },
  scPlatePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  scPlateText: {
    color: '#86EFAC',
    fontSize: 13.5,
    fontWeight: '700',
  },
  batteryNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  batteryText: {
    color: '#FDE68A',
    fontSize: 12.5,
    fontWeight: '600',
  },
});
