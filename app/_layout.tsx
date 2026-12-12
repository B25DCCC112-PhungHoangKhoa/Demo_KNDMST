import React from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ParkingProvider } from '../src/context/ParkingContext';
import { COLORS } from '../src/theme';

function WebMobileShell({ children }: { children: React.ReactNode }) {
  const { width, height } = useWindowDimensions();
  const isDesktopWeb = Platform.OS === 'web' && width > 500;

  if (!isDesktopWeb) {
    return <View style={styles.mobileFull}>{children}</View>;
  }

  return (
    <View style={[styles.webStage, { minHeight: height }]}>
      <View style={styles.phoneFrame}>{children}</View>
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ParkingProvider>
        <StatusBar style="dark" />
        <WebMobileShell>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: COLORS.bg },
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="offline-qr" options={{ presentation: 'card' }} />
            <Stack.Screen name="report-plate" options={{ presentation: 'card' }} />
            <Stack.Screen name="vehicles" options={{ presentation: 'card' }} />
            <Stack.Screen name="topup" options={{ presentation: 'card' }} />
            <Stack.Screen name="monthly-pass" options={{ presentation: 'card' }} />
            <Stack.Screen name="transactions" options={{ presentation: 'card' }} />
            <Stack.Screen name="navigation" options={{ presentation: 'card' }} />
            <Stack.Screen name="edit-location" options={{ presentation: 'card' }} />
            <Stack.Screen name="gate-demo" options={{ presentation: 'card' }} />
          </Stack>
        </WebMobileShell>
      </ParkingProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  mobileFull: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  webStage: {
    flex: 1,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 12,
  },
  phoneFrame: {
    width: 412,
    height: 852,
    maxHeight: '96%',
    backgroundColor: COLORS.bg,
    borderRadius: 38,
    overflow: 'hidden',
    borderWidth: 8,
    borderColor: '#0E2444',
    ...(Platform.OS === 'web'
      ? { boxShadow: '0px 24px 60px rgba(14, 36, 68, 0.25)' }
      : {}),
  } as any,
});
