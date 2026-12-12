import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, RADIUS } from '../theme';

interface AppHeaderProps {
  kicker: string;
  title: string;
  badgeText: string;
  onBadgePress?: () => void;
}

export function AppHeader({ kicker, title, badgeText, onBadgePress }: AppHeaderProps) {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.leftRow}>
        <Pressable
          onPress={() => router.push('/gate-demo')}
          style={({ pressed }) => [styles.logoBox, pressed && { opacity: 0.85 }]}
          accessibilityLabel="Mở mô phỏng cổng ALPR"
        >
          <Text style={styles.logoText}>P</Text>
        </Pressable>
        <View style={styles.titleWrap}>
          <Text style={styles.kicker} numberOfLines={1}>
            {kicker}
          </Text>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={onBadgePress ?? (() => router.push('/gate-demo'))}
        style={({ pressed }) => [styles.badge, pressed && { opacity: 0.75 }]}
        accessibilityLabel="Chế độ Demo cổng ALPR"
      >
        <Text style={styles.badgeText}>{badgeText}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 14,
    backgroundColor: COLORS.bg,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  logoBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: '300',
    letterSpacing: 0.5,
  },
  titleWrap: {
    flex: 1,
  },
  kicker: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.crimson,
    letterSpacing: 0.8,
    marginBottom: 1,
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.4,
  },
  badge: {
    backgroundColor: '#EDF2F7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    marginLeft: 8,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textBody,
  },
});
