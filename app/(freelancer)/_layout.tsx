import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { AppIcon, type IconName } from '@/components/icon';
import { strings } from '@/i18n/pt-BR';
import { colors } from '@/theme';

function tabIcon(name: IconName) {
  return ({ color }: { color: ColorValue }) => <AppIcon name={name} color={String(color)} size={24} />;
}

export default function FreelancerLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.textMuted, headerStyle: { backgroundColor: colors.primary }, headerTintColor: colors.card, headerTitleStyle: { fontWeight: '900' } }}>
      <Tabs.Screen name="home" options={{ title: 'Início', tabBarIcon: tabIcon('Home') }} />
      <Tabs.Screen name="plans" options={{ title: 'Planos', tabBarIcon: tabIcon('CalendarDays') }} />
      <Tabs.Screen name="wallet" options={{ title: strings.wallet, tabBarIcon: tabIcon('WalletCards') }} />
      <Tabs.Screen name="profile" options={{ title: strings.profile, tabBarIcon: tabIcon('CircleUserRound') }} />
      <Tabs.Screen name="post-ad" options={{ href: null, title: strings.postAd }} />
    </Tabs>
  );
}
