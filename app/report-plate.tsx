import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AlertTriangle, CheckCircle2, Send } from 'lucide-react-native';
import { SubHeader } from '../src/components/SubHeader';
import { useParking } from '../src/context/ParkingContext';
import { COLORS, RADIUS, SHADOWS } from '../src/theme';

const QUICK_REASONS = [
  'Biển số dính bùn / trời mưa',
  'Camera đọc nhầm số 8 thành B',
  'Ánh sáng ngược tại cổng',
  'Đang đi xe dự phòng đã đăng ký',
];

export default function ReportPlateScreen() {
  const { activeVehicle, plateReports, submitPlateReport } = useParking();
  const [cameraRead, setCameraRead] = useState('29E2-456.7B');
  const [correctPlate, setCorrectPlate] = useState(activeVehicle.plate);
  const [note, setNote] = useState(QUICK_REASONS[0]);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!correctPlate.trim()) return;
    submitPlateReport(cameraRead, correctPlate, note);
    setSubmitted(true);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <SubHeader kicker="NÂNG CẤP V2 · XỬ LÝ < 5 GIÂY" title="Báo sai biển số" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {submitted && (
          <View style={styles.successBox}>
            <CheckCircle2 size={20} color={COLORS.green} strokeWidth={2.4} />
            <View style={{ flex: 1 }}>
              <Text style={styles.successTitle}>Đã gửi chốt bảo vệ & xác nhận mở cổng!</Text>
              <Text style={styles.successSub}>
                Biển số {correctPlate} đã được đồng bộ với màn hình bác bảo vệ trong 2,1 giây.
              </Text>
            </View>
          </View>
        )}

        {/* Comparison card */}
        <View style={styles.card}>
          <View style={styles.alertRow}>
            <AlertTriangle size={17} color={COLORS.amber} />
            <Text style={styles.alertTitle}>Sửa nhanh ký tự ALPR đọc nhầm</Text>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Biển số Camera ALPR vừa đọc</Text>
            <TextInput
              value={cameraRead}
              onChangeText={setCameraRead}
              style={[styles.input, styles.inputWarn]}
              autoCapitalize="characters"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Biển số đúng của bạn</Text>
            <TextInput
              value={correctPlate}
              onChangeText={setCorrectPlate}
              style={styles.input}
              autoCapitalize="characters"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Nguyên nhân nhanh (1 chạm)</Text>
            <View style={styles.chipWrap}>
              {QUICK_REASONS.map((r) => (
                <Pressable
                  key={r}
                  onPress={() => setNote(r)}
                  style={[styles.chip, note === r && styles.chipActive]}
                >
                  <Text style={[styles.chipText, note === r && styles.chipTextActive]}>{r}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Pressable
            onPress={handleSubmit}
            style={({ pressed }) => [styles.submitBtn, pressed && { opacity: 0.88 }]}
          >
            <Send size={16} color={COLORS.white} />
            <Text style={styles.submitText}>Gửi xác nhận chốt bảo vệ ngay</Text>
          </Pressable>
        </View>

        {/* Recent reports */}
        <View>
          <Text style={styles.sectionTitle}>Lịch sử báo sai biển số</Text>
          <View style={styles.list}>
            {plateReports.map((rep) => (
              <View key={rep.id} style={styles.repCard}>
                <View style={styles.repTop}>
                  <Text style={styles.repPlates}>
                    {rep.cameraPlate}  →  <Text style={{ color: COLORS.green }}>{rep.correctPlate}</Text>
                  </Text>
                  <View style={styles.donePill}>
                    <Text style={styles.donePillText}>{rep.status}</Text>
                  </View>
                </View>
                <Text style={styles.repNote}>{rep.note}</Text>
                <Text style={styles.repTime}>{rep.time}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingHorizontal: 20, paddingBottom: 28, gap: 16 },
  successBox: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: COLORS.greenBg,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  successTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.green },
  successSub: { fontSize: 12, color: '#166534', marginTop: 2, lineHeight: 17 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 14,
    ...SHADOWS.card,
  },
  alertRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  alertTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.navy },
  fieldGroup: { gap: 6 },
  label: { fontSize: 12.5, fontWeight: '700', color: COLORS.textBody },
  input: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.navy,
  },
  inputWarn: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FCD34D',
    color: COLORS.amber,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.infoBg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.navy,
    borderColor: COLORS.navy,
  },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textBody },
  chipTextActive: { color: COLORS.white },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.crimson,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    marginTop: 4,
  },
  submitText: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
  sectionTitle: { fontSize: 16.5, fontWeight: '800', color: COLORS.navy, marginBottom: 10 },
  list: { gap: 10 },
  repCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  repTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  repPlates: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  donePill: { backgroundColor: COLORS.greenBg, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 7 },
  donePillText: { fontSize: 11, fontWeight: '700', color: COLORS.green },
  repNote: { fontSize: 12.5, color: COLORS.textBody },
  repTime: { fontSize: 11.5, color: COLORS.textMuted },
});
