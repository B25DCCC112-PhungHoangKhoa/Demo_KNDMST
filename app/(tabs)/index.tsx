import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Bike, Check, Clock, CloudOff, Flag, Sparkles } from 'lucide-react-native';
import { AppHeader } from '../../src/components/AppHeader';
import { DynamicQRCode } from '../../src/components/DynamicQRCode';
import { InfoBanner } from '../../src/components/InfoBanner';
import { useParking } from '../../src/context/ParkingContext';
import { COLORS, RADIUS, SHADOWS } from '../../src/theme';

export default function QrPassScreen() {
  const router = useRouter();
  const {
    activeVehicle,
    qrSecondsLeft,
    qrSeed,
    isOfflineMode,
    location,
    forceRefreshQr,
  } = useParking();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader
        kicker="S-LINK  /  DỊCH VỤ SINH VIÊN"
        title="PTIT Smart-Parking"
        badgeText="01"
        onBadgePress={() => router.push('/gate-demo')}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting */}
        <View style={styles.greetingBlock}>
          <Text style={styles.greetingTitle}>Xin chào, Sinh viên PTIT</Text>
          <Text style={styles.greetingSub}>Dùng mã QR khi vào hoặc rời bãi xe.</Text>
        </View>

        {/* Registered Vehicle Card (tappable -> Manage Vehicles) */}
        <Pressable
          onPress={() => router.push('/vehicles')}
          style={({ pressed }) => [styles.vehicleCard, pressed && { opacity: 0.9 }]}
        >
          <View style={styles.vehicleIconBox}>
            <Bike size={22} color={COLORS.navy} strokeWidth={2} />
          </View>
          <View style={styles.vehicleInfo}>
            <Text style={styles.vehicleLabel}>Xe đã đăng ký</Text>
            <Text style={styles.vehiclePlate}>{activeVehicle.plate}</Text>
          </View>
          <View style={styles.verifiedBadge}>
            <Check size={14} color={COLORS.green} strokeWidth={2.8} />
            <Text style={styles.verifiedText}>Đã xác thực</Text>
          </View>
        </Pressable>

        {/* Dynamic QR Card */}
        <View style={styles.qrCard}>
          <View style={styles.qrCardHeader}>
            <Text style={styles.qrCardTitle}>MÃ QR GỬI XE</Text>
            <View
              style={[
                styles.statusBadge,
                location.isParked ? styles.statusParked : styles.statusReady,
              ]}
            >
              <Check size={13} color={COLORS.green} strokeWidth={2.8} />
              <Text style={styles.statusText}>
                {location.isParked ? 'Sẵn sàng Check-in' : 'Sẵn sàng Check-in'}
              </Text>
            </View>
          </View>

          <Pressable onPress={forceRefreshQr} style={styles.qrCenter}>
            <DynamicQRCode seed={qrSeed} size={214} offline={isOfflineMode} />
          </Pressable>

          <View style={styles.countdownRow}>
            <Clock size={16} color={COLORS.crimson} strokeWidth={2.2} />
            <Text style={styles.countdownText}>
              Mã QR tự làm mới sau <Text style={styles.countdownNum}>{qrSecondsLeft}</Text> giây
            </Text>
          </View>
        </View>

        {/* Two Action Buttons matching Screen 01 */}
        <View style={styles.actionRow}>
          <Pressable
            onPress={() => router.push('/offline-qr')}
            style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.88 }]}
          >
            <CloudOff size={17} color={COLORS.white} strokeWidth={2.2} />
            <Text style={styles.primaryBtnText}>Chế độ Offline QR</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/report-plate')}
            style={({ pressed }) => [styles.outlineBtn, pressed && { opacity: 0.82 }]}
          >
            <Flag size={16} color={COLORS.navy} strokeWidth={2.1} />
            <Text style={styles.outlineBtnText}>Báo sai biển số</Text>
          </Pressable>
        </View>

        {/* Info Banner */}
        <InfoBanner
          title="Trình mã tại cổng"
          subtitle="Chỉ hiển thị mã QR khi đến lượt của bạn."
          icon="info"
        />

        {/* Quick Live Demo Trigger (for Presentation / Wizard of Oz ALPR 3s Walkthrough) */}
        <Pressable
          onPress={() => router.push('/gate-demo')}
          style={({ pressed }) => [styles.demoStrip, pressed && { opacity: 0.85 }]}
        >
          <View style={styles.demoStripLeft}>
            <View style={styles.demoIcon}>
              <Sparkles size={16} color={COLORS.crimson} strokeWidth={2.2} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.demoTitle}>Mô phỏng qua cổng ALPR (3 giây)</Text>
              <Text style={styles.demoSub}>
                Thử quét biển số + mở barrier & Chế độ chốt bảo vệ
              </Text>
            </View>
          </View>
          <Text style={styles.demoCta}>Thử ngay →</Text>
        </Pressable>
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
    gap: 16,
  },
  greetingBlock: {
    marginTop: 2,
  },
  greetingTitle: {
    fontSize: 25,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  greetingSub: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  vehicleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.infoBg,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  vehicleIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E9EEF5',
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  vehiclePlate: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: 0.3,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.greenBg,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.green,
  },
  qrCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  qrCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  qrCardTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 0.8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  statusReady: {
    backgroundColor: COLORS.greenBg,
  },
  statusParked: {
    backgroundColor: COLORS.greenBg,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.green,
  },
  qrCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 16,
  },
  countdownText: {
    fontSize: 13.5,
    color: COLORS.textBody,
    fontWeight: '500',
  },
  countdownNum: {
    fontWeight: '800',
    color: COLORS.navy,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.navy,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: RADIUS.md,
  },
  primaryBtnText: {
    color: COLORS.white,
    fontSize: 13.5,
    fontWeight: '700',
  },
  outlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
  },
  outlineBtnText: {
    color: COLORS.navy,
    fontSize: 13.5,
    fontWeight: '700',
  },
  demoStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#E5A3AF',
  },
  demoStripLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  demoIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.crimsonSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.navy,
  },
  demoSub: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  demoCta: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.crimson,
    marginLeft: 8,
  },
});
