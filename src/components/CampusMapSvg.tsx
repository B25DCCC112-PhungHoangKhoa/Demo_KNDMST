import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { MapPin } from 'lucide-react-native';
import { COLORS, RADIUS, SHADOWS } from '../theme';
import { ParkingZone } from '../context/ParkingContext';

interface CampusMapSvgProps {
  zones: ParkingZone[];
  selectedZoneId: string;
  onSelectZone: (id: 'A1A2' | 'KHUB' | 'KTX') => void;
}

export function CampusMapSvg({ zones, selectedZoneId, onSelectZone }: CampusMapSvgProps) {
  const getZoneStatusStyle = (z: ParkingZone) => {
    const ratio = z.occupied / z.capacity;
    if (ratio >= 0.9) return { bg: '#FCE8EC', text: COLORS.crimson, border: '#F5C2CC' };
    if (ratio >= 0.75) return { bg: '#FEF3C7', text: COLORS.amber, border: '#FDE68A' };
    return { bg: '#E6F6EC', text: COLORS.green, border: '#BBF7D0' };
  };

  const zA1 = zones.find((z) => z.id === 'A1A2')!;
  const zB = zones.find((z) => z.id === 'KHUB')!;
  const zKtx = zones.find((z) => z.id === 'KTX')!;

  const stA1 = getZoneStatusStyle(zA1);
  const stB = getZoneStatusStyle(zB);
  const stKtx = getZoneStatusStyle(zKtx);

  return (
    <View style={styles.mapCard}>
      <Svg width="100%" height={206} viewBox="0 0 360 206" preserveAspectRatio="none">
        {/* Background */}
        <Rect x={0} y={0} width={360} height={206} fill="#E9EFF6" />

        {/* Subtle grid */}
        {[60, 120, 180, 240, 300].map((x) => (
          <Line key={`gx-${x}`} x1={x} y1={0} x2={x} y2={206} stroke="#DCE4EE" strokeWidth={1} strokeDasharray="3 3" />
        ))}
        {[52, 104, 156].map((y) => (
          <Line key={`gy-${y}`} x1={0} y1={y} x2={360} y2={y} stroke="#DCE4EE" strokeWidth={1} strokeDasharray="3 3" />
        ))}

        {/* Building footprints */}
        <Rect x={102} y={14} width={34} height={54} rx={5} fill="#D5DFEB" />
        <Rect x={24} y={66} width={28} height={36} rx={5} fill="#D5DFEB" />
        <Rect x={58} y={76} width={36} height={36} rx={5} fill="#D5DFEB" />
        <Rect x={274} y={14} width={66} height={26} rx={5} fill="#D5DFEB" />
        <Rect x={156} y={116} width={44} height={36} rx={5} fill="#D5DFEB" />

        {/* Campus Roads */}
        <Path
          d="M 0 176 L 86 176 Q 112 176 112 150 L 112 128 Q 112 110 132 110 L 360 110"
          stroke="#FFFFFF"
          strokeWidth={18}
          fill="none"
          strokeLinecap="round"
        />
        <Path
          d="M 164 0 L 164 56 Q 164 76 184 76 L 236 76 Q 254 76 254 96 L 254 206"
          stroke="#FFFFFF"
          strokeWidth={16}
          fill="none"
          strokeLinecap="round"
        />
        <Path
          d="M 0 176 L 86 176 Q 112 176 112 150 L 112 128 Q 112 110 132 110 L 360 110"
          stroke="#DCE5F0"
          strokeWidth={1}
          fill="none"
        />

        {/* Trees */}
        <Circle cx={312} cy={70} r={10} fill="#C6DEC9" />
        <Circle cx={326} cy={78} r={6} fill="#B8D5BC" />
        <Circle cx={206} cy={126} r={7} fill="#C6DEC9" />
        <Circle cx={28} cy={126} r={8} fill="#C6DEC9" />
      </Svg>

      {/* Interactive Pin: A1 - A2 */}
      <Pressable
        onPress={() => onSelectZone('A1A2')}
        style={[
          styles.pin,
          { top: 34, left: 32, backgroundColor: stA1.bg, borderColor: selectedZoneId === 'A1A2' ? stA1.text : stA1.border },
          selectedZoneId === 'A1A2' && styles.pinSelected,
        ]}
      >
        <MapPin size={13} color={stA1.text} strokeWidth={2.5} />
        <Text style={[styles.pinText, { color: stA1.text }]}>A1 - A2</Text>
      </Pressable>

      {/* Interactive Pin: Khu B */}
      <Pressable
        onPress={() => onSelectZone('KHUB')}
        style={[
          styles.pin,
          { top: 64, left: '48%', backgroundColor: stB.bg, borderColor: selectedZoneId === 'KHUB' ? stB.text : stB.border },
          selectedZoneId === 'KHUB' && styles.pinSelected,
        ]}
      >
        <MapPin size={13} color={stB.text} strokeWidth={2.5} />
        <Text style={[styles.pinText, { color: stB.text }]}>Khu B</Text>
      </Pressable>

      {/* Interactive Pin: Hầm Ký túc xá */}
      <Pressable
        onPress={() => onSelectZone('KTX')}
        style={[
          styles.pin,
          { bottom: 26, right: 20, backgroundColor: stKtx.bg, borderColor: selectedZoneId === 'KTX' ? stKtx.text : stKtx.border },
          selectedZoneId === 'KTX' && styles.pinSelected,
        ]}
      >
        <MapPin size={13} color={stKtx.text} strokeWidth={2.5} />
        <Text style={[styles.pinText, { color: stKtx.text }]}>Hầm Ký túc xá</Text>
      </Pressable>

      {/* Static Label: Cổng chính */}
      <View style={styles.gateTag}>
        <Text style={styles.gateTagText}>Cổng chính</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mapCard: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    position: 'relative',
    backgroundColor: '#E9EFF6',
  },
  pin: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    ...SHADOWS.card,
  },
  pinSelected: {
    transform: [{ scale: 1.05 }],
  },
  pinText: {
    fontSize: 13,
    fontWeight: '700',
  },
  gateTag: {
    position: 'absolute',
    bottom: 42,
    left: 16,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  gateTagText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
});
