import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bike, Check, Plus } from 'lucide-react-native';
import { SubHeader } from '../src/components/SubHeader';
import { InfoBanner } from '../src/components/InfoBanner';
import { useParking } from '../src/context/ParkingContext';
import { COLORS, RADIUS, SHADOWS } from '../src/theme';

export default function VehiclesScreen() {
  const { vehicles, activeVehicle, selectVehicle, addVehicle } = useParking();
  const [showAdd, setShowAdd] = useState(false);
  const [plate, setPlate] = useState('');
  const [model, setModel] = useState('');
  const [type, setType] = useState<'Xe máy' | 'Xe máy điện'>('Xe máy');

  const handleAdd = () => {
    if (!plate.trim()) return;
    addVehicle(plate, model, type);
    setPlate('');
    setModel('');
    setShowAdd(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <SubHeader kicker="HỒ SƠ PHƯƠNG TIỆN S-LINK" title="Xe đã đăng ký" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.list}>
          {vehicles.map((v) => {
            const selected = v.id === activeVehicle.id;
            return (
              <Pressable
                key={v.id}
                onPress={() => selectVehicle(v.id)}
                style={[styles.card, selected && styles.cardActive]}
              >
                <View style={[styles.iconBox, selected && { backgroundColor: COLORS.navy }]}>
                  <Bike size={22} color={selected ? COLORS.white : COLORS.navy} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.plate}>{v.plate}</Text>
                  <Text style={styles.model}>{v.model}</Text>
                  <Text style={styles.type}>{v.type} · Đã xác thực S-Link</Text>
                </View>
                {selected ? (
                  <View style={styles.activePill}>
                    <Check size={13} color={COLORS.green} strokeWidth={2.8} />
                    <Text style={styles.activePillText}>Đang dùng</Text>
                  </View>
                ) : (
                  <Text style={styles.switchText}>Chọn xe</Text>
                )}
              </Pressable>
            );
          })}
        </View>

        {!showAdd ? (
          <Pressable
            onPress={() => setShowAdd(true)}
            style={({ pressed }) => [styles.addToggle, pressed && { opacity: 0.85 }]}
          >
            <Plus size={17} color={COLORS.navy} strokeWidth={2.5} />
            <Text style={styles.addToggleText}>Thêm phương tiện mới</Text>
          </Pressable>
        ) : (
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Đăng ký thêm biển số xe</Text>
            <TextInput
              placeholder="Ví dụ: 29D1-998.21"
              placeholderTextColor={COLORS.textLight}
              value={plate}
              onChangeText={setPlate}
              autoCapitalize="characters"
              style={styles.input}
            />
            <TextInput
              placeholder="Dòng xe & màu sắc (vd: Wave Alpha Đỏ)"
              placeholderTextColor={COLORS.textLight}
              value={model}
              onChangeText={setModel}
              style={styles.input}
            />
            <View style={styles.typeRow}>
              {(['Xe máy', 'Xe máy điện'] as const).map((t) => (
                <Pressable
                  key={t}
                  onPress={() => setType(t)}
                  style={[styles.typeBtn, type === t && styles.typeBtnActive]}
                >
                  <Text style={[styles.typeBtnText, type === t && { color: COLORS.white }]}>{t}</Text>
                </Pressable>
              ))}
            </View>
            <View style={styles.formActions}>
              <Pressable onPress={() => setShowAdd(false)} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Hủy</Text>
              </Pressable>
              <Pressable onPress={handleAdd} style={styles.saveBtn}>
                <Text style={styles.saveText}>Lưu biển số</Text>
              </Pressable>
            </View>
          </View>
        )}

        <InfoBanner
          title="Hỗ trợ tối đa 02 biển số / tài khoản sinh viên"
          subtitle="Giải quyết tình huống đi xe dự phòng hoặc xe gia đình; hệ thống chỉ cho phép 1 xe gửi trong bãi tại cùng thời điểm."
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingHorizontal: 20, paddingBottom: 28, gap: 16 },
  list: { gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  cardActive: {
    borderColor: COLORS.navy,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: COLORS.infoBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plate: { fontSize: 18, fontWeight: '800', color: COLORS.navy },
  model: { fontSize: 12.5, color: COLORS.textBody, marginTop: 2 },
  type: { fontSize: 11.5, color: COLORS.green, fontWeight: '600', marginTop: 2 },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.greenBg,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  activePillText: { fontSize: 11.5, fontWeight: '700', color: COLORS.green },
  switchText: { fontSize: 12.5, fontWeight: '700', color: COLORS.navy },
  addToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1.2,
    borderStyle: 'dashed',
    borderColor: COLORS.borderStrong,
    paddingVertical: 14,
  },
  addToggleText: { fontSize: 14, fontWeight: '700', color: COLORS.navy },
  formCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  formTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  input: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14.5,
    fontWeight: '600',
    color: COLORS.navy,
  },
  typeRow: { flexDirection: 'row', gap: 10 },
  typeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.infoBg,
    alignItems: 'center',
  },
  typeBtnActive: { backgroundColor: COLORS.navy },
  typeBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.textBody },
  formActions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
  },
  cancelText: { fontSize: 13.5, fontWeight: '700', color: COLORS.textBody },
  saveBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
  },
  saveText: { fontSize: 13.5, fontWeight: '700', color: COLORS.white },
});
