import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Check, MapPin, Zap } from 'lucide-react-native';
import { SubHeader } from '../src/components/SubHeader';
import { useParking } from '../src/context/ParkingContext';
import { COLORS, RADIUS, SHADOWS } from '../src/theme';

export default function EditLocationScreen() {
  const router = useRouter();
  const { zones, location, updateParkedLocation } = useParking();

  const [zoneId, setZoneId] = useState<'A1A2' | 'KHUB' | 'KTX'>(location.zoneId);
  const currentZone = useMemo(() => zones.find((z) => z.id === zoneId) ?? zones[1], [zones, zoneId]);
  const [row, setRow] = useState<string>(location.row);
  const [spot, setSpot] = useState<string>(location.spotCode.replace(/^Ô\s*/i, ''));

  const handleSelectZone = (id: 'A1A2' | 'KHUB' | 'KTX') => {
    setZoneId(id);
    const z = zones.find((item) => item.id === id) ?? zones[1];
    const firstRow = z.rows[0];
    setRow(firstRow);
    setSpot(`${firstRow[0]}-27`);
  };

  const spotOptions = useMemo(() => {
    const prefix = row[0] ?? 'B';
    return Array.from({ length: 12 }, (_, idx) => `${prefix}-${21 + idx}`);
  }, [row]);

  const handleSave = () => {
    updateParkedLocation(zoneId, row, spot);
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <SubHeader kicker="NÂNG CẤP V2 · LƯU 1 CHẠM (3 GIÂY)" title="Sửa vị trí đỗ xe" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.tipBox}>
          <Zap size={16} color={COLORS.green} strokeWidth={2.4} />
          <Text style={styles.tipText}>
            Tự nhận khu vực từ cổng check-in — chỉ cần chạm chọn Dãy & Ô đỗ (giảm từ 20s xuống 3s).
          </Text>
        </View>

        {/* Zone selector */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. Chọn khu bãi xe</Text>
          <View style={styles.rowChips}>
            {zones.map((z) => {
              const active = z.id === zoneId;
              return (
                <Pressable
                  key={z.id}
                  onPress={() => handleSelectZone(z.id)}
                  style={[styles.zoneChip, active && styles.zoneChipActive]}
                >
                  <Text style={[styles.zoneChipText, active && { color: COLORS.white }]}>
                    {z.shortName}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Row selector */}
          <Text style={[styles.sectionTitle, { marginTop: 8 }]}>2. Chọn dãy xe</Text>
          <View style={styles.rowChips}>
            {currentZone.rows.map((r) => {
              const active = r === row;
              return (
                <Pressable
                  key={r}
                  onPress={() => {
                    setRow(r);
                    setSpot(`${r[0]}-27`);
                  }}
                  style={[styles.rowBtn, active && styles.zoneChipActive]}
                >
                  <Text style={[styles.zoneChipText, active && { color: COLORS.white }]}>
                    Dãy {r}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Bay grid selector */}
          <Text style={[styles.sectionTitle, { marginTop: 8 }]}>3. Chọn ô đỗ</Text>
          <View style={styles.spotGrid}>
            {spotOptions.map((sp) => {
              const active = sp === spot;
              return (
                <Pressable
                  key={sp}
                  onPress={() => setSpot(sp)}
                  style={[styles.spotCell, active && styles.spotCellActive]}
                >
                  <Text style={[styles.spotText, active && { color: COLORS.white }]}>{sp}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Preview & Save */}
        <View style={styles.previewCard}>
          <MapPin size={18} color={COLORS.navy} />
          <Text style={styles.previewText}>
            Vị trí mới: <Text style={{ fontWeight: '800' }}>{currentZone.name} · Ô {spot}</Text> (Dãy {row})
          </Text>
        </View>

        <Pressable
          onPress={handleSave}
          style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.88 }]}
        >
          <Check size={17} color={COLORS.white} strokeWidth={2.5} />
          <Text style={styles.saveBtnText}>Lưu vị trí ngay</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingHorizontal: 20, paddingBottom: 28, gap: 14 },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.greenBg,
    borderRadius: RADIUS.md,
    padding: 12,
  },
  tipText: { flex: 1, fontSize: 12.2, color: '#166534', fontWeight: '600', lineHeight: 17 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
    ...SHADOWS.card,
  },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  rowChips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  zoneChip: {
    flex: 1,
    minWidth: 96,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.infoBg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rowBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.infoBg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  zoneChipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  zoneChipText: { fontSize: 12.5, fontWeight: '700', color: COLORS.navy },
  spotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  spotCell: {
    width: '22.8%',
    paddingVertical: 11,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.bg,
    borderWidth: 1.2,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  spotCellActive: { backgroundColor: COLORS.crimson, borderColor: COLORS.crimson },
  spotText: { fontSize: 13, fontWeight: '800', color: COLORS.navy },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.infoBg,
    borderRadius: RADIUS.md,
    padding: 14,
  },
  previewText: { fontSize: 13.5, color: COLORS.navy, flex: 1 },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.navy,
    paddingVertical: 15,
    borderRadius: RADIUS.md,
  },
  saveBtnText: { color: COLORS.white, fontSize: 14.5, fontWeight: '800' },
});
