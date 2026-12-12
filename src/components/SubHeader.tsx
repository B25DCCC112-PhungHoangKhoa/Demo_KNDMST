import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { COLORS, RADIUS } from '../theme';

interface SubHeaderProps {
  kicker?: string;
  title: string;
  rightSlot?: React.ReactNode;
}

export function SubHeader({ kicker = 'PTIT SMART-PARKING', title, rightSlot }: SubHeaderProps) {
  const router = useRouter();

  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => router.back()}
        style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.75 }]}
        accessibilityLabel="Quay lại"
      >
        <ArrowLeft size={20} color={COLORS.navy} strokeWidth={2.3} />
      </Pressable>

      <View style={styles.titleWrap}>
        <Text style={styles.kicker}>{kicker}</Text>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>

      {rightSlot ?? <View style={{ width: 40 }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 14,
    gap: 12,
    backgroundColor: COLORS.bg,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
  },
  kicker: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.crimson,
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 18.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 1,
  },
});
