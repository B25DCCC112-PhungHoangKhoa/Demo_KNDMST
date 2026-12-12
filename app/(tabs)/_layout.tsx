import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Map, MapPin, ScanQrCode, Wallet } from 'lucide-react-native';
import { COLORS } from '../../src/theme';

function TabIconWrap({ focused, children }: { focused: boolean; children: React.ReactNode }) {
  return <View style={[styles.iconPill, focused && styles.iconPillActive]}>{children}</View>;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.crimson,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 86 : 74,
          paddingTop: 6,
          paddingBottom: Platform.OS === 'ios' ? 22 : 10,
        },
        tabBarItemStyle: {
          justifyContent: 'center',
          paddingVertical: 2,
        },
        tabBarLabelStyle: {
          fontSize: 11.5,
          fontWeight: '600',
          marginTop: 4,
          lineHeight: 15,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Mã gửi xe',
          tabBarIcon: ({ color, focused }) => (
            <TabIconWrap focused={focused}>
              <ScanQrCode size={21} color={color} strokeWidth={focused ? 2.2 : 1.9} />
            </TabIconWrap>
          ),
        }}
      />
      <Tabs.Screen
        name="wallet"
        options={{
          title: 'Ví gửi xe',
          tabBarIcon: ({ color, focused }) => (
            <TabIconWrap focused={focused}>
              <Wallet size={21} color={color} strokeWidth={focused ? 2.2 : 1.9} />
            </TabIconWrap>
          ),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: 'Bản đồ',
          tabBarIcon: ({ color, focused }) => (
            <TabIconWrap focused={focused}>
              <Map size={21} color={color} strokeWidth={focused ? 2.2 : 1.9} />
            </TabIconWrap>
          ),
        }}
      />
      <Tabs.Screen
        name="location"
        options={{
          title: 'Vị trí xe',
          tabBarIcon: ({ color, focused }) => (
            <TabIconWrap focused={focused}>
              <MapPin size={21} color={color} strokeWidth={focused ? 2.2 : 1.9} />
            </TabIconWrap>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    width: 48,
    height: 30,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: COLORS.crimsonSoft,
  },
});
