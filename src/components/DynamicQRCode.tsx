import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { COLORS, SHADOWS } from '../theme';

interface DynamicQRCodeProps {
  seed: number;
  size?: number;
  offline?: boolean;
}

const GRID = 25;

function buildQrMatrix(seed: number): boolean[][] {
  const mat: boolean[][] = Array.from({ length: GRID }, () => Array(GRID).fill(false));

  const placeFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        mat[r0 + r][c0 + c] = isBorder || isCenter;
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, GRID - 7);
  placeFinder(GRID - 7, 0);

  // Alignment pattern near bottom-right
  const ar = GRID - 9;
  const ac = GRID - 9;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const border = r === 0 || r === 4 || c === 0 || c === 4;
      const center = r === 2 && c === 2;
      mat[ar + r][ac + c] = border || center;
    }
  }

  // Timing patterns
  for (let i = 8; i < GRID - 8; i++) {
    mat[6][i] = i % 2 === 0;
    mat[i][6] = i % 2 === 0;
  }

  const isReserved = (r: number, c: number) => {
    if (r < 8 && c < 8) return true;
    if (r < 8 && c >= GRID - 8) return true;
    if (r >= GRID - 8 && c < 8) return true;
    if (r >= ar && r < ar + 5 && c >= ac && c < ac + 5) return true;
    if (r === 6 || c === 6) return true;
    return false;
  };

  // Deterministic pseudo-random modules from seed
  let state = (seed ^ 0x9e3779b9) >>> 0;
  const nextBit = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return ((state >>> 16) & 1) === 1;
  };

  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      if (!isReserved(r, c)) {
        mat[r][c] = nextBit();
      }
    }
  }

  return mat;
}

export function DynamicQRCode({ seed, size = 216, offline = false }: DynamicQRCodeProps) {
  const matrix = useMemo(() => buildQrMatrix(seed), [seed]);
  const quiet = 18;
  const qrSize = size - quiet * 2;
  const cell = qrSize / GRID;
  const bracketColor = offline ? COLORS.green : COLORS.crimson;
  const qrColor = COLORS.navy;

  return (
    <View style={[styles.frame, { width: size + 24, height: size + 24 }]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Four rounded corner viewfinder brackets matching Screen 01 */}
        <Path
          d={`M 4 28 L 4 12 Q 4 4 12 4 L 28 4`}
          stroke={bracketColor}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d={`M ${size - 28} 4 L ${size - 12} 4 Q ${size - 4} 4 ${size - 4} 12 L ${size - 4} 28`}
          stroke={bracketColor}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d={`M 4 ${size - 28} L 4 ${size - 12} Q 4 ${size - 4} 12 ${size - 4} L 28 ${size - 4}`}
          stroke={bracketColor}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d={`M ${size - 28} ${size - 4} L ${size - 12} ${size - 4} Q ${size - 4} ${size - 4} ${size - 4} ${size - 12} L ${size - 4} ${size - 28}`}
          stroke={bracketColor}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
        />

        {/* QR Modules */}
        {matrix.map((row, r) =>
          row.map((on, c) =>
            on ? (
              <Rect
                key={`${r}-${c}`}
                x={quiet + c * cell}
                y={quiet + r * cell}
                width={cell + 0.35}
                height={cell + 0.35}
                fill={qrColor}
              />
            ) : null
          )
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EEF2F7',
    ...SHADOWS.card,
  },
});
