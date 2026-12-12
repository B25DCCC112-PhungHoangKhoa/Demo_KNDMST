import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Bike, Check, Clock, CornerUpRight, MapPin, Pencil } from 'lucide-react-native';
import { AppHeader } from '../../src/components/AppHeader';
import { PtitRealMap } from '../../src/components/PtitRealMap';
import { InfoBanner } from '../../src/components/InfoBanner';
import { useParking } from '../../src/context/ParkingContext';
import { COLORS, RADIUS, SHADOWS } from '../../src/theme';

export default function LocationScreen() {
  const router = useRouter();
  const { location, activeVehicle, simulateCheckIn } = useParking();

  const spotShort = location.spotCode.replace(/^Ô\s*/i, '');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader
        kicker="PTIT  /  GỬI XE THÔNG MINH"
        title="Vị trí xe đang gửi"
        badgeText="04"
        onBadgePress={() => router.push('/gate-demo')}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Saved Spot Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <Text style={styles.heroLabel}>ĐIỂM ĐỖ ĐÃ LƯU</Text>
            <View style={styles.statusPill}>
              <Check size={13} color={COLORS.white} strokeWidth={2.6} />
              <Text style={styles.statusPillText}>
                {location.isParked ? 'Đang gửi xe' : 'Đã lấy xe'}
              </Text>
            </View>
          </View>

          <View style={styles.heroMainRow}>
            <View style={styles.heroPinBox}>
              <MapPin size={22} color={COLORS.white} strokeWidth={2.2} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroSpotTitle}>
                {location.zoneName} · {location.spotCode}
              </Text>
              <Text style={styles.heroSpotSub}>{location.floorDetail}</Text>
            </View>
          </View>

          {!location.isParked && (
            <Pressable
              onPress={() => simulateCheckIn('KHUB')}
              style={styles.reParkBtn}
            >
              <Text style={styles.reParkText}>Mô phỏng gửi xe mới tại Khu B →</Text>
            </Pressable>
          )}
        </View>

        {/* Real PTIT Hà Đông Walking Route Map */}
        <View>
          <Text style={styles.sectionTitle}>Tìm xe trong bãi</Text>
          <PtitRealMap
            mode="route"
            zoneId={location.zoneId}
            zoneName={location.zoneName}
            spotShort={spotShort}
            onLocatePress={() => router.push('/navigation')}
            height={244}
          />
        </View>

        {/* Session Details Card */}
        <View>
          <Text style={styles.sectionTitle}>Chi tiết lượt gửi</Text>
          <View style={styles.detailCard}>
            <View style={styles.detailCol}>
              <View style={styles.detailIconCircle}>
                <Bike size={18} color={COLORS.navy} strokeWidth={2} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.detailLabel}>Biển số xe</Text>
                <Text style={styles.detailValue}>{activeVehicle.plate}</Text>
              </View>
            </View>

            <View style={styles.verticalDivider} />

            <View style={styles.detailCol}>
              <View style={styles.detailIconCircle}>
                <Clock size={18} color={COLORS.navy} strokeWidth={2} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.detailLabel}>Giờ vào bãi</Text>
                <Text style={styles.detailValue}>{location.checkInTime}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Two Action Buttons matching Screen 04 */}
        <View style={styles.actionRow}>
          <Pressable
            onPress={() => router.push('/navigation')}
            style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.88 }]}
          >
            <CornerUpRight size={17} color={COLORS.white} strokeWidth={2.3} />
            <Text style={styles.primaryBtnText}>Chỉ đường đến xe</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/edit-location')}
            style={({ pressed }) => [styles.outlineBtn, pressed && { opacity: 0.82 }]}
          >
            <Pencil size={15} color={COLORS.navy} strokeWidth={2.1} />
            <Text style={styles.outlineBtnText}>Sửa vị trí</Text>
          </Pressable>
        </View>

        {/* Saved At Info Banner */}
        <InfoBanner
          title={`Lưu lúc ${location.savedAt}`}
          subtitle="Nếu đổi chỗ đỗ, hãy cập nhật vị trí mới."
          icon="clock"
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
    gap: 16,
  },
  heroCard: {
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.xl,
    padding: 18,
    ...SHADOWS.floating,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  heroLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#CBD5E1',
    letterSpacing: 0.9,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.navyPill,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
  },
  heroMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  heroPinBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.navyPill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroSpotTitle: {
    fontSize: 23,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -0.4,
  },
  heroSpotSub: {
    fontSize: 13.5,
    color: '#CBD5E1',
    marginTop: 3,
  },
  reParkBtn: {
    marginTop: 14,
    backgroundColor: COLORS.navyPill,
    borderRadius: RADIUS.sm,
    paddingVertical: 9,
    alignItems: 'center',
  },
  reParkText: {
    color: '#93C5FD',
    fontSize: 12.5,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  detailCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  detailCol: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  detailIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.infoBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailLabel: {
    fontSize: 11.5,
    color: COLORS.textMuted,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  verticalDivider: {
    width: 1,
    height: 36,
    backgroundColor: COLORS.border,
    marginHorizontal: 8,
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
});
