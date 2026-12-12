import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { MapPin, Navigation } from 'lucide-react-native';
import { COLORS, RADIUS, SHADOWS } from '../theme';

interface BikeRouteMapSvgProps {
  zoneName: string;
  spotShort: string; // e.g. "B-27"
  onLocatePress?: () => void;
  height?: number;
}

export function BikeRouteMapSvg({
  zoneName,
  spotShort,
  onLocatePress,
  height = 216,
}: BikeRouteMapSvgProps) {
  return (
    <View style={[styles.mapCard, { height }]}>
      <Svg width="100%" height={height} viewBox="0 0 360 216" preserveAspectRatio="none">
        <Rect x={0} y={0} width={360} height={216} fill="#E9EFF6" />

        {/* Buildings */}
        <Rect x={120} y={14} width={34} height={42} rx={5} fill="#D5DFEB" />
        <Rect x={24} y={64} width={28} height={36} rx={5} fill="#D5DFEB" />
        <Rect x={62} y={76} width={36} height={34} rx={5} fill="#D5DFEB" />
        <Rect x={166} y={114} width={44} height={36} rx={5} fill="#D5DFEB" />
        <Rect x={282} y={14} width={60} height={26} rx={5} fill="#D5DFEB" />

        {/* Campus paths */}
        <Path
          d="M 48 216 L 48 168 Q 48 148 68 148 L 176 148 Q 196 148 196 128 L 196 112 Q 196 96 214 96 L 360 96"
          stroke="#FFFFFF"
          strokeWidth={20}
          fill="none"
          strokeLinecap="round"
        />
        <Path
          d="M 164 0 L 164 60 Q 164 78 184 78 L 240 78 Q 258 78 258 98 L 258 216"
          stroke="#FFFFFF"
          strokeWidth={18}
          fill="none"
          strokeLinecap="round"
        />

        {/* Trees */}
        <Circle cx={30} cy={128} r={9} fill="#C6DEC9" />
        <Circle cx={48} cy={118} r={6} fill="#B8D5BC" />
        <Circle cx={218} cy={124} r={7} fill="#C6DEC9" />
        <Circle cx={208} cy={136} r={5} fill="#B8D5BC" />
        <Circle cx={322} cy={70} r={9} fill="#C6DEC9" />

        {/* Dashed walking route from Cổng chính to parked bike */}
        <Path
          d="M 48 194 L 48 166 Q 48 148 66 148 L 176 148 Q 196 148 196 128 L 196 112 Q 196 96 214 96 L 236 96"
          stroke={COLORS.navy}
          strokeWidth={3.5}
          strokeDasharray="7 6"
          strokeLinecap="round"
          fill="none"
        />

        {/* Origin dot */}
        <Circle cx={48} cy={194} r={8} fill="#FFFFFF" />
        <Circle cx={48} cy={194} r={5} fill={COLORS.navy} />

        {/* Destination pulse */}
        <Circle cx={238} cy={96} r={10} fill="rgba(14, 36, 68, 0.16)" />
        <Circle cx={238} cy={96} r={4.5} fill={COLORS.navy} />
      </Svg>

      {/* Top-left zone pill */}
      <View style={styles.zoneTag}>
        <Text style={styles.zoneTagText}>{zoneName}</Text>
      </View>

      {/* Parked bike dark pill */}
      <View style={styles.bikePin}>
        <MapPin size={14} color={COLORS.white} strokeWidth={2.4} />
        <Text style={styles.bikePinText}>Xe của bạn · {spotShort}</Text>
      </View>

      {/* Cổng chính tag */}
      <View style={styles.gateTag}>
        <Text style={styles.gateTagText}>Cổng chính</Text>
      </View>

      {/* Bottom-right navigation compass button */}
      <Pressable
        onPress={onLocatePress}
        style={({ pressed }) => [styles.locateBtn, pressed && { opacity: 0.75 }]}
        accessibilityLabel="Mở chỉ đường chi tiết"
      >
        <Navigation size={18} color={COLORS.navy} strokeWidth={2.2} />
      </Pressable>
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
  zoneTag: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  zoneTagText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  bikePin: {
    position: 'absolute',
    top: 66,
    right: 26,
    backgroundColor: COLORS.navy,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    ...SHADOWS.floating,
  },
  bikePinText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  gateTag: {
    position: 'absolute',
    bottom: 22,
    left: 68,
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
  locateBtn: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
});
