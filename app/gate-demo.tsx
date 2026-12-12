import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Camera,
  CheckCircle2,
  LogIn,
  LogOut,
  Shield,
  Sparkles,
  UserCheck,
  Zap,
} from 'lucide-react-native';
import { SubHeader } from '../src/components/SubHeader';
import { useParking } from '../src/context/ParkingContext';
import { COLORS, formatVND, RADIUS, SHADOWS } from '../src/theme';

type SimState = 'idle' | 'scanning' | 'matched' | 'open';

export default function GateDemoScreen() {
  const router = useRouter();
  const {
    activeVehicle,
    balance,
    passType,
    location,
    simulateCheckIn,
    simulateCheckOut,
  } = useParking();

  const [roleView, setRoleView] = useState<'gate' | 'guard'>('gate');
  const [simType, setSimType] = useState<'in' | 'out'>('in');
  const [simState, setSimState] = useState<SimState>('idle');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [lastFee, setLastFee] = useState<number | null>(null);
  const [guardResolved, setGuardResolved] = useState(false);

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const runSimulation = (mode: 'in' | 'out') => {
    clearTimers();
    setSimType(mode);
    setSimState('scanning');
    setElapsedMs(0);
    setLastFee(null);

    const start = Date.now();
    const tick = setInterval(() => {
      setElapsedMs(Date.now() - start);
    }, 60);

    const t1 = setTimeout(() => {
      setSimState('matched');
    }, 1150);

    const t2 = setTimeout(() => {
      clearInterval(tick);
      setElapsedMs(2380);
      setSimState('open');
      if (mode === 'in') {
        simulateCheckIn('KHUB');
      } else {
        const res = simulateCheckOut();
        setLastFee(res.feeCharged);
      }
    }, 2350);

    timersRef.current = [t1, t2, tick as unknown as ReturnType<typeof setTimeout>];
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <SubHeader kicker="TRÌNH DIỄN LIVE · 3 GIÂY QUA CỔNG" title="Mô phỏng Cổng ALPR" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Persona Switcher: Gate ALPR vs Security Guard Booth */}
        <View style={styles.segmentWrap}>
          <Pressable
            onPress={() => setRoleView('gate')}
            style={[styles.segBtn, roleView === 'gate' && styles.segBtnActive]}
          >
            <Camera size={15} color={roleView === 'gate' ? COLORS.white : COLORS.textMuted} />
            <Text style={[styles.segText, roleView === 'gate' && styles.segTextActive]}>
              Cổng ALPR + QR
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setRoleView('guard')}
            style={[styles.segBtn, roleView === 'guard' && styles.segBtnActive]}
          >
            <Shield size={15} color={roleView === 'guard' ? COLORS.white : COLORS.textMuted} />
            <Text style={[styles.segText, roleView === 'guard' && styles.segTextActive]}>
              Chốt Bảo vệ (Bác Hùng)
            </Text>
          </Pressable>
        </View>

        {roleView === 'gate' ? (
          <>
            {/* Dark ALPR Camera Monitor */}
            <View style={styles.monitor}>
              <View style={styles.monitorTop}>
                <View style={styles.liveDotRow}>
                  <View style={styles.redDot} />
                  <Text style={styles.monitorCam}>CAM-02 · CỔNG KHU B</Text>
                </View>
                <Text style={styles.timerText}>{(elapsedMs / 1000).toFixed(2)}s</Text>
              </View>

              <View style={styles.plateFrame}>
                <Text style={styles.plateKicker}>
                  {simState === 'idle'
                    ? 'SẴN SÀNG QUÉT BIỂN SỐ & QR'
                    : simState === 'scanning'
                    ? 'CAMERA ALPR ĐANG NHẬN DIỆN (< 1,5s)...'
                    : simState === 'matched'
                    ? 'ĐÃ KHỚP BIỂN SỐ & TÀI KHOẢN S-LINK!'
                    : simType === 'in'
                    ? '✓ BARRIER ĐÃ MỞ — CHÀO MỪNG VÀO BÃI!'
                    : '✓ BARRIER ĐÃ MỞ — ĐÃ TỰ TRỪ PHÍ VÍ PTIT!'}
                </Text>

                <View
                  style={[
                    styles.plateBox,
                    simState === 'open' && { borderColor: '#4ADE80' },
                    simState === 'scanning' && { borderColor: '#FBBF24' },
                  ]}
                >
                  <Text style={styles.plateValue}>{activeVehicle.plate}</Text>
                </View>

                <Text style={styles.plateSub}>
                  {simState === 'open' && simType === 'out'
                    ? lastFee === 0
                      ? 'Vé tháng hoạt động · Phí 0 VNĐ · Số dư ' + formatVND(balance)
                      : `Đã trừ −${formatVND(lastFee ?? 5000)} · Số dư còn ${formatVND(balance)}`
                    : simState === 'open' && simType === 'in'
                    ? `Đã lưu tự động: ${location.zoneName} · ${location.spotCode}`
                    : `Ví PTIT: ${formatVND(balance)} · ${passType === 'monthly' ? 'Vé tháng' : 'Vé lượt 5.000đ'}`}
                </Text>
              </View>

              {/* Step Status Chips */}
              <View style={styles.stepStrip}>
                {[
                  { k: 'ALPR', done: simState === 'matched' || simState === 'open' },
                  { k: 'QR Động', done: simState === 'matched' || simState === 'open' },
                  { k: 'Ví PTIT', done: simState === 'open' },
                  { k: 'Mở Barrier', done: simState === 'open' },
                ].map((s) => (
                  <View key={s.k} style={[styles.stepChip, s.done && styles.stepChipDone]}>
                    <Text style={[styles.stepChipText, s.done && { color: '#052E16' }]}>
                      {s.done ? '✓ ' : ''}
                      {s.k}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Trigger Buttons */}
            <View style={styles.triggerRow}>
              <Pressable
                onPress={() => runSimulation('in')}
                style={({ pressed }) => [styles.inBtn, pressed && { opacity: 0.88 }]}
              >
                <LogIn size={18} color={COLORS.white} />
                <Text style={styles.triggerText}>Mô phỏng Vào bãi</Text>
              </Pressable>

              <Pressable
                onPress={() => runSimulation('out')}
                style={({ pressed }) => [styles.outBtn, pressed && { opacity: 0.88 }]}
              >
                <LogOut size={18} color={COLORS.white} />
                <Text style={styles.triggerText}>Mô phỏng Ra cổng</Text>
              </Pressable>
            </View>

            {/* KPI Comparison Card */}
            <View style={styles.kpiCard}>
              <View style={styles.kpiHead}>
                <Zap size={16} color={COLORS.crimson} />
                <Text style={styles.kpiTitle}>So sánh với quy trình thủ công cũ</Text>
              </View>
              <View style={styles.kpiGrid}>
                <View style={styles.kpiCol}>
                  <Text style={styles.kpiOld}>26,4 giây</Text>
                  <Text style={styles.kpiLabel}>Thủ công (thẻ + tiền lẻ)</Text>
                </View>
                <View style={styles.kpiCol}>
                  <Text style={styles.kpiNew}>~2,4 giây</Text>
                  <Text style={styles.kpiLabel}>PTIT Smart-Parking (−90%)</Text>
                </View>
              </View>
            </View>

            {simState === 'open' && (
              <Pressable
                onPress={() => router.replace(simType === 'in' ? '/(tabs)/location' : '/(tabs)/wallet')}
                style={styles.jumpBtn}
              >
                <Sparkles size={16} color={COLORS.navy} />
                <Text style={styles.jumpBtnText}>
                  {simType === 'in'
                    ? 'Xem vị trí xe vừa lưu →'
                    : 'Xem biên lai vừa trừ trong Ví PTIT →'}
                </Text>
              </Pressable>
            )}
          </>
        ) : (
          /* Security Guard View (Persona 2: Bác Trần Văn Hùng) */
          <View style={{ gap: 14 }}>
            <View style={styles.guardHeaderCard}>
              <View style={styles.guardAvatar}>
                <UserCheck size={22} color={COLORS.white} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.guardName}>Chốt Bảo vệ · Bác Trần Văn Hùng</Text>
                <Text style={styles.guardRole}>
                  Chế độ giám sát tự động · Không thu tiền mặt · Không phát thẻ
                </Text>
              </View>
            </View>

            {/* Exception handling card (v2 feature) */}
            <View style={styles.card}>
              <View style={styles.exTop}>
                <Text style={styles.exTitle}>Cảnh báo ngoại lệ cần xác nhận (1)</Text>
                <View style={[styles.exBadge, guardResolved && { backgroundColor: COLORS.greenBg }]}>
                  <Text style={[styles.exBadgeText, guardResolved && { color: COLORS.green }]}>
                    {guardResolved ? 'Đã mở cổng' : 'Chờ 1 chạm'}
                  </Text>
                </View>
              </View>

              <Text style={styles.exDesc}>
                Làn 2 · Biển dính bùn nhẹ: Camera đọc <Text style={{ fontWeight: '800' }}>29E2-456.7B</Text> ·
                Hồ sơ S-Link: <Text style={{ fontWeight: '800', color: COLORS.green }}>29E2-456.78</Text> (Khớp 94%)
              </Text>

              {!guardResolved ? (
                <Pressable
                  onPress={() => setGuardResolved(true)}
                  style={({ pressed }) => [styles.approveBtn, pressed && { opacity: 0.88 }]}
                >
                  <CheckCircle2 size={17} color={COLORS.white} />
                  <Text style={styles.approveBtnText}>Xác nhận đúng biển & Nâng barrier (&lt; 3s)</Text>
                </Pressable>
              ) : (
                <View style={styles.resolvedBar}>
                  <CheckCircle2 size={16} color={COLORS.green} />
                  <Text style={styles.resolvedText}>Đã sửa ký tự B → 8 và nâng barrier thành công!</Text>
                </View>
              )}
            </View>

            {/* Auto-approved live stream */}
            <View style={styles.card}>
              <Text style={styles.exTitle}>Luồng xe tự động qua cổng (5 phút qua)</Text>
              {[
                { plate: '29E2-456.78', lane: 'Làn 1 · Khu B', sec: '2,3s', mode: 'ALPR + QR' },
                { plate: '30H1-214.09', lane: 'Làn 1 · Khu B', sec: '2,6s', mode: 'Offline QR' },
                { plate: '29B1-889.12', lane: 'Làn 2 · Hầm KTX', sec: '2,9s', mode: 'ALPR + Vé tháng' },
              ].map((item) => (
                <View key={item.plate} style={styles.logRow}>
                  <View>
                    <Text style={styles.logPlate}>{item.plate}</Text>
                    <Text style={styles.logSub}>
                      {item.lane} · {item.mode}
                    </Text>
                  </View>
                  <View style={styles.secPill}>
                    <Text style={styles.secPillText}>✓ {item.sec}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingHorizontal: 20, paddingBottom: 28, gap: 15 },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceMuted,
    padding: 4,
    borderRadius: RADIUS.md,
    gap: 6,
  },
  segBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
  },
  segBtnActive: { backgroundColor: COLORS.navy },
  segText: { fontSize: 12.5, fontWeight: '700', color: COLORS.textMuted },
  segTextActive: { color: COLORS.white },
  monitor: {
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.xl,
    padding: 18,
    gap: 14,
    ...SHADOWS.floating,
  },
  monitorTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  liveDotRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  redDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#EF4444' },
  monitorCam: { fontSize: 11, fontWeight: '700', color: '#CBD5E1', letterSpacing: 0.8 },
  timerText: { fontSize: 16, fontWeight: '800', color: '#86EFAC' },
  plateFrame: { alignItems: 'center', gap: 10, paddingVertical: 6 },
  plateKicker: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#FDE68A',
    letterSpacing: 0.6,
    textAlign: 'center',
  },
  plateBox: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: '#94A3B8',
  },
  plateValue: { fontSize: 28, fontWeight: '900', color: COLORS.navy, letterSpacing: 1.5 },
  plateSub: { fontSize: 12.5, color: '#CBD5E1', textAlign: 'center' },
  stepStrip: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', justifyContent: 'center' },
  stepChip: {
    backgroundColor: COLORS.navyPill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  stepChipDone: { backgroundColor: '#86EFAC' },
  stepChipText: { fontSize: 11, fontWeight: '700', color: '#CBD5E1' },
  triggerRow: { flexDirection: 'row', gap: 10 },
  inBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.green,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
  },
  outBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.crimson,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
  },
  triggerText: { color: COLORS.white, fontSize: 13.5, fontWeight: '800' },
  kpiCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
    ...SHADOWS.card,
  },
  kpiHead: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  kpiTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  kpiGrid: { flexDirection: 'row', gap: 10 },
  kpiCol: {
    flex: 1,
    backgroundColor: COLORS.infoBg,
    borderRadius: RADIUS.md,
    padding: 12,
    alignItems: 'center',
  },
  kpiOld: { fontSize: 19, fontWeight: '800', color: COLORS.crimson },
  kpiNew: { fontSize: 19, fontWeight: '800', color: COLORS.green },
  kpiLabel: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 3, textAlign: 'center' },
  jumpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1.2,
    borderColor: COLORS.navy,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
  },
  jumpBtnText: { fontSize: 13.5, fontWeight: '800', color: COLORS.navy },
  guardHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.xl,
    padding: 16,
  },
  guardAvatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.crimson,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guardName: { fontSize: 15.5, fontWeight: '800', color: COLORS.white },
  guardRole: { fontSize: 12, color: '#CBD5E1', marginTop: 2 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
    ...SHADOWS.card,
  },
  exTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  exTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.navy },
  exBadge: { backgroundColor: COLORS.amberBg, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 7 },
  exBadgeText: { fontSize: 11, fontWeight: '700', color: COLORS.amber },
  exDesc: { fontSize: 13, color: COLORS.textBody, lineHeight: 19 },
  approveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.green,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
  },
  approveBtnText: { color: COLORS.white, fontSize: 13.5, fontWeight: '800' },
  resolvedBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.greenBg,
    padding: 11,
    borderRadius: RADIUS.md,
  },
  resolvedText: { fontSize: 12.5, fontWeight: '700', color: COLORS.green, flex: 1 },
  logRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F7',
  },
  logPlate: { fontSize: 14.5, fontWeight: '800', color: COLORS.navy },
  logSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 1 },
  secPill: { backgroundColor: COLORS.greenBg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  secPillText: { fontSize: 12, fontWeight: '700', color: COLORS.green },
});
