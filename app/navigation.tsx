import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { CheckCircle2, CornerUpRight, Footprints, MapPin } from 'lucide-react-native';
import { SubHeader } from '../src/components/SubHeader';
import { PtitRealMap } from '../src/components/PtitRealMap';
import { PTIT_GEO } from '../src/data/ptitGeo';
import { useParking } from '../src/context/ParkingContext';
import { COLORS, RADIUS, SHADOWS } from '../src/theme';

export default function NavigationScreen() {
  const router = useRouter();
  const { location, activeVehicle } = useParking();
  const [stepIdx, setStepIdx] = useState(0);

  const spotShort = location.spotCode.replace(/^Ô\s*/i, '');
  const geoZone = PTIT_GEO.zones[location.zoneId];
  const steps = [
    {
      title: 'Từ Cổng chính (Km10 Trần Phú) đi thẳng vào sân',
      desc: `Đi dọc trục chính qua Nhà A1 hướng về phía ${location.zoneName}.`,
      dist: `${geoZone.distanceMeters}m · ${geoZone.walkLabel}`,
    },
    {
      title: `Rẽ vào khu vực ${location.zoneName}`,
      desc: `Đi theo biển chỉ dẫn vào ${location.floorDetail}.`,
      dist: `${Math.round(geoZone.distanceMeters * 0.45)}m · ~40 giây`,
    },
    {
      title: `Đến ${location.spotCode} · Biển ${activeVehicle.plate}`,
      desc: 'Xe của bạn đang đỗ ngay trước mặt ở hàng giữa.',
      dist: '0m · Đã đến nơi!',
    },
  ];

  const current = steps[stepIdx];
  const arrived = stepIdx === steps.length - 1;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <SubHeader kicker="TÌM XE TRONG BÃI" title={`Chỉ đường tới ${location.spotCode}`} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Live Step Banner */}
        <View style={[styles.navBanner, arrived && { backgroundColor: COLORS.green }]}>
          <View style={styles.navIcon}>
            {arrived ? (
              <CheckCircle2 size={24} color={COLORS.green} />
            ) : (
              <CornerUpRight size={24} color={COLORS.navy} />
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.navDist}>{current.dist}</Text>
            <Text style={styles.navTitle}>{current.title}</Text>
            <Text style={styles.navDesc}>{current.desc}</Text>
          </View>
        </View>

        {/* Real PTIT Hà Đông Map with live walker dot */}
        <PtitRealMap
          mode="route"
          zoneId={location.zoneId}
          zoneName={location.zoneName}
          spotShort={spotShort}
          activeStepIndex={stepIdx}
          height={264}
        />

        {/* Stepper checklist */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Lộ trình từng bước</Text>
          {steps.map((st, idx) => {
            const done = idx < stepIdx;
            const active = idx === stepIdx;
            return (
              <Pressable
                key={st.title}
                onPress={() => setStepIdx(idx)}
                style={[styles.stepRow, active && styles.stepRowActive]}
              >
                <View
                  style={[
                    styles.stepBadge,
                    done && { backgroundColor: COLORS.green },
                    active && { backgroundColor: COLORS.navy },
                  ]}
                >
                  {done ? (
                    <CheckCircle2 size={14} color={COLORS.white} />
                  ) : idx === steps.length - 1 ? (
                    <MapPin size={13} color={active ? COLORS.white : COLORS.textMuted} />
                  ) : (
                    <Footprints size={13} color={active ? COLORS.white : COLORS.textMuted} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.stepTitle, active && { color: COLORS.navy }]}>{st.title}</Text>
                  <Text style={styles.stepDesc}>{st.desc}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Action Button */}
        {!arrived ? (
          <Pressable
            onPress={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
            style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.88 }]}
          >
            <Text style={styles.primaryBtnText}>Mô phỏng bước đi tiếp theo →</Text>
          </Pressable>
        ) : (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable
              onPress={() => router.replace('/(tabs)/index')}
              style={({ pressed }) => [styles.primaryBtn, { flex: 1, backgroundColor: COLORS.green }, pressed && { opacity: 0.88 }]}
            >
              <Text style={styles.primaryBtnText}>Mở QR ra cổng ngay</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingHorizontal: 20, paddingBottom: 28, gap: 16 },
  navBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.xl,
    padding: 18,
    ...SHADOWS.floating,
  },
  navIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navDist: { fontSize: 11.5, fontWeight: '700', color: '#86EFAC', letterSpacing: 0.5 },
  navTitle: { fontSize: 16.5, fontWeight: '800', color: COLORS.white, marginTop: 2 },
  navDesc: { fontSize: 12.5, color: '#E2E8F0', marginTop: 3, lineHeight: 17 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
    ...SHADOWS.card,
  },
  cardTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginBottom: 4 },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 10,
    borderRadius: RADIUS.md,
  },
  stepRowActive: { backgroundColor: COLORS.infoBg },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.textBody },
  stepDesc: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  primaryBtn: {
    backgroundColor: COLORS.navy,
    paddingVertical: 15,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  primaryBtnText: { color: COLORS.white, fontSize: 14.5, fontWeight: '700' },
});
