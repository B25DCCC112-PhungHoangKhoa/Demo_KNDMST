import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Clock, Info } from 'lucide-react-native';
import { COLORS, RADIUS } from '../theme';

interface InfoBannerProps {
  title: string;
  subtitle: string;
  icon?: 'info' | 'clock';
}

export function InfoBanner({ title, subtitle, icon = 'info' }: InfoBannerProps) {
  return (
    <View style={styles.box}>
      <View style={styles.iconWrap}>
        {icon === 'clock' ? (
          <Clock size={18} color={COLORS.navy} strokeWidth={2} />
        ) : (
          <Info size={18} color={COLORS.navy} strokeWidth={2} />
        )}
      </View>
      <View style={styles.textWrap}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.infoBg,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    lineHeight: 17,
  },
});
