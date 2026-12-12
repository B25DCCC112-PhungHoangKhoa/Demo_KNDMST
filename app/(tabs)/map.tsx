import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { CornerUpRight, Navigation, RefreshCw, X } from 'lucide-react-native';
import { AppHeader } from '../../src/components/AppHeader';
import { PtitRealMap } from '../../src/components/PtitRealMap';
import { InfoBanner } from '../../src/components/InfoBanner';
import { ParkingZone, useParking } from '../../src/context/ParkingContext';
import { COLORS, RADIUS, SHADOWS } from '../../src/theme';

function getZoneStatus(z: ParkingZone) {
  const free = Math.max(0, z.capacity - z.occupied);
  const pctFree = Math.round((free / z.capacity) * 100);
  const pctUsed = Math.min(100, Math.round((z.occupied / z.capacity) * 100));

  if (pctUsed >= 90) {
    return {
      label: 'Đã đầy',
      pillBg: COLORS.crimsonSoft,
      pillText: COLORS.crimson,
      barColor: COLORS.crimson,
      free,
      pctUsed,
    };
  }
  if (pctUsed >= 75) {
    return {
      label: 'Sắp đầy',
      pillBg: COLORS.amberBg,
      pillText: COLORS.amber,
      barColor: COLORS.amberBar,
      free,
      pctUsed,
    };
  }
  return {
    label: `Còn ${pctFree}%`,
    pillBg: COLORS.greenBg,
    pillText: COLORS.green,
    barColor: COLORS.green,
    free,
    pctUsed,
  };
}

export default function MapScreen() {
  const router = useRouter();
  const { zones, lastUpdated, refreshZones, simulateCheckIn } = useParking();
  const [selectedZoneId, setSelectedZoneId] = useState<'A1A2' | 'KHUB' | 'KTX'>('KHUB');
  const [detailZone, setDetailZone] = useState<ParkingZone | null>(null);

  const recommended = useMemo(() => {
    return [...zones].sort((a, b) => (b.capacity - b.occupied) / b.capacity - (a.capacity - a.occupied) / a.capacity)[0];
  }, [zones]);

  const recFree = Math.max(0, recommended.capacity - recommended.occupied);

  const handleSelectPin = (id: 'A1A2' | 'KHUB' | 'KTX') => {
    setSelectedZoneId(id);
    const z = zones.find((item) => item.id === id) ?? null;
    setDetailZone(z);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader
        kicker="PTIT  /  GỬI XE THÔNG MINH"
        title="Bản đồ bãi xe PTIT"
        badgeText="03"
        onBadgePress={() => router.push('/gate-demo')}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Sub-header row */}
        <View style={styles.subHeader}>
          <Text style={styles.campusLabel}>CƠ SỞ HÀ NỘI</Text>
          <Pressable
            onPress={refreshZones}
            style={({ pressed }) => [styles.liveBadge, pressed && { opacity: 0.75 }]}
          >
            <RefreshCw size={12} color={COLORS.green} strokeWidth={2.5} />
            <Text style={styles.liveBadgeText}>Đang cập nhật</Text>
          </Pressable>
        </View>

        {/* Real Interactive PTIT Hà Đông Map (OpenStreetMap / Satellite) */}
        <PtitRealMap
          mode="heatmap"
          zones={zones}
          selectedZoneId={selectedZoneId}
          onSelectZone={handleSelectPin}
          height={256}
        />

        {/* Legend Row */}
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: COLORS.green }]} />
            <Text style={styles.legendText}>Còn chỗ</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: COLORS.amberBar }]} />
            <Text style={styles.legendText}>Sắp đầy</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: COLORS.crimson }]} />
            <Text style={styles.legendText}>Đã đầy</Text>
          </View>
        </View>

        {/* Recommendation Banner */}
        <Pressable
          onPress={() => handleSelectPin(recommended.id)}
          style={({ pressed }) => [styles.recBanner, pressed && { opacity: 0.9 }]}
        >
          <View style={styles.recIconBox}>
            <CornerUpRight size={19} color={COLORS.green} strokeWidth={2.4} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.recTitle}>Nên rẽ vào {recommended.name}</Text>
            <Text style={styles.recSub}>
              Còn {recFree} chỗ trống tại {recommended.name}.
            </Text>
          </View>
        </Pressable>

        {/* Zone Status List */}
        <View>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Tình trạng từng khu</Text>
            <Text style={styles.updatedAt}>Cập nhật lúc {lastUpdated}</Text>
          </View>

          <View style={styles.zoneList}>
            {zones.map((z) => {
              const st = getZoneStatus(z);
              return (
                <Pressable
                  key={z.id}
                  onPress={() => handleSelectPin(z.id)}
                  style={({ pressed }) => [
                    styles.zoneCard,
                    selectedZoneId === z.id && styles.zoneCardSelected,
                    pressed && { opacity: 0.88 },
                  ]}
                >
                  <View style={styles.zoneTopRow}>
                    <Text style={styles.zoneName}>{z.name}</Text>
                    <View style={styles.zoneRightMeta}>
                      <Text style={styles.zoneCount}>
                        {z.occupied}/{z.capacity} xe
                      </Text>
                      <View style={[styles.zonePill, { backgroundColor: st.pillBg }]}>
                        <Text style={[styles.zonePillText, { color: st.pillText }]}>
                          {st.label}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${st.pctUsed}%`, backgroundColor: st.barColor },
                      ]}
                    />
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Info Banner */}
        <InfoBanner
          title="Số liệu có thể thay đổi"
          subtitle="Kiểm tra lại chỗ trống khi đến cổng."
          icon="info"
        />
      </ScrollView>

      {/* Zone Detail Sheet Modal */}
      <Modal
        visible={detailZone !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailZone(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setDetailZone(null)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            {detailZone && (() => {
              const st = getZoneStatus(detailZone);
              return (
                <>
                  <View style={styles.modalHeader}>
                    <View>
                      <Text style={styles.modalKicker}>CHI TIẾT KHU GỬI XE</Text>
                      <Text style={styles.modalTitle}>{detailZone.name}</Text>
                    </View>
                    <Pressable onPress={() => setDetailZone(null)} style={styles.closeBtn}>
                      <X size={18} color={COLORS.navy} />
                    </Pressable>
                  </View>

                  <Text style={styles.modalFloors}>{detailZone.floors}</Text>

                  <View style={styles.modalStatsRow}>
                    <View style={styles.modalStatBox}>
                      <Text style={styles.modalStatVal}>{st.free}</Text>
                      <Text style={styles.modalStatLbl}>Chỗ còn trống</Text>
                    </View>
                    <View style={styles.modalStatBox}>
                      <Text style={styles.modalStatVal}>~{detailZone.avgWaitSec}s</Text>
                      <Text style={styles.modalStatLbl}>Chờ qua cổng</Text>
                    </View>
                    <View style={styles.modalStatBox}>
                      <Text style={[styles.modalStatVal, { color: st.pillText }]}>{st.label}</Text>
                      <Text style={styles.modalStatLbl}>Trạng thái</Text>
                    </View>
                  </View>

                  <View style={styles.modalActions}>
                    <Pressable
                      onPress={() => {
                        simulateCheckIn(detailZone.id);
                        setDetailZone(null);
                        router.push('/(tabs)/location');
                      }}
                      style={({ pressed }) => [styles.modalPrimaryBtn, pressed && { opacity: 0.88 }]}
                    >
                      <Navigation size={16} color={COLORS.white} />
                      <Text style={styles.modalPrimaryText}>Chọn & Check-in khu này</Text>
                    </Pressable>
                  </View>
                </>
              );
            })()}
          </Pressable>
        </Pressable>
      </Modal>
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
    gap: 14,
  },
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  campusLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 0.9,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.greenBg,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  liveBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.green,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textBody,
  },
  recBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.greenBg,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
    borderWidth: 1,
    borderColor: '#CBEFD8',
  },
  recIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.green,
  },
  recSub: {
    fontSize: 12.5,
    color: '#166534',
    marginTop: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 10,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  updatedAt: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.navy,
  },
  zoneList: {
    gap: 10,
  },
  zoneCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  zoneCardSelected: {
    borderColor: '#B8C9DF',
  },
  zoneTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 11,
  },
  zoneName: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  zoneRightMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  zoneCount: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  zonePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  zonePillText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EDF2F7',
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    borderRadius: 3,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(14, 36, 68, 0.45)',
    justifyContent: 'flex-end',
    padding: 16,
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 20,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  modalKicker: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.crimson,
    letterSpacing: 0.8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.navy,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalFloors: {
    fontSize: 13.5,
    color: COLORS.textMuted,
  },
  modalStatsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  modalStatBox: {
    flex: 1,
    backgroundColor: COLORS.infoBg,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  modalStatVal: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.navy,
  },
  modalStatLbl: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 3,
  },
  modalActions: {
    marginTop: 4,
  },
  modalPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.navy,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
  },
  modalPrimaryText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
});
