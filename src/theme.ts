import { Platform } from 'react-native';

export const COLORS = {
  // Primary PTIT & Prototype palette
  navy: '#0E2444',
  navyLight: '#1B365D',
  navyPill: '#243E63',
  crimson: '#C8102E',
  crimsonSoft: '#FCE8EC',
  crimsonDark: '#A30B24',

  // Surfaces
  bg: '#F8FAFC',
  white: '#FFFFFF',
  surfaceMuted: '#F1F5F9',
  infoBg: '#F2F5FA',
  border: '#E5EAF2',
  borderStrong: '#CBD5E1',

  // Text
  textPrimary: '#0E2444',
  textBody: '#334155',
  textMuted: '#64748B',
  textLight: '#94A3B8',

  // Status
  green: '#15803D',
  greenBright: '#16A34A',
  greenBg: '#E6F6EC',
  amber: '#9A5B04',
  amberBar: '#925B07',
  amberBg: '#FEF3C7',
  red: '#B91C1C',
  redBg: '#FEE2E2',
  blue: '#1D4ED8',
  blueBg: '#DBEAFE',
};

export const RADIUS = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  full: 999,
};

export const SHADOWS = {
  card: Platform.select({
    ios: {
      shadowColor: '#0E2444',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
    },
    android: {
      elevation: 2,
    },
    default: {
      boxShadow: '0px 4px 16px rgba(14, 36, 68, 0.06)',
    },
  }),
  floating: Platform.select({
    ios: {
      shadowColor: '#0E2444',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.14,
      shadowRadius: 18,
    },
    android: {
      elevation: 6,
    },
    default: {
      boxShadow: '0px 8px 24px rgba(14, 36, 68, 0.14)',
    },
  }),
};

export function formatVND(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formatted} VNĐ`;
}
