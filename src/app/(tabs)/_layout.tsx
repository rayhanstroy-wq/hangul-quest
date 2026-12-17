import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookIcon, HomeIcon, MapIcon, UserIcon } from '@/components/icons';
import { colors, fonts } from '@/theme';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 16 },
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopWidth: 0,
          height: 72 + insets.bottom,
          paddingTop: 8,
          paddingBottom: insets.bottom + 10,
          ...Platform.select({
            web: { boxShadow: '0px -4px 16px rgba(91,69,214,0.08)' },
            default: { elevation: 12, shadowColor: colors.primaryDark, shadowOpacity: 0.08, shadowRadius: 12 },
          }),
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{ title: 'Home', tabBarIcon: ({ color, focused }) => <HomeIcon color={String(color)} filled={focused} /> }}
      />
      <Tabs.Screen
        name="map"
        options={{ title: 'Quest Map', tabBarIcon: ({ color, focused }) => <MapIcon color={String(color)} filled={focused} /> }}
      />
      <Tabs.Screen
        name="vocabulary"
        options={{ title: 'Words', tabBarIcon: ({ color, focused }) => <BookIcon color={String(color)} filled={focused} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile', tabBarIcon: ({ color, focused }) => <UserIcon color={String(color)} filled={focused} /> }}
      />
    </Tabs>
  );
}
