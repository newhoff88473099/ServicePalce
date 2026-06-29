import { Redirect, Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { AppIcon, type IconName } from '@/components/icon';
import { strings } from '@/i18n/pt-BR';
import { useAuthStore } from '@/store/auth-store';
import { colors } from '@/theme';

function tabIcon(name: IconName) {
  return ({ color }: { color: ColorValue }) => <AppIcon name={name} color={String(color)} size={24} />;
}

export default function ClientLayout() {
  const session = useAuthStore((state) => state.session);

  if (!session) return <Redirect href="/(onboarding)/slides" />;

  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.textMuted, headerStyle: { backgroundColor: colors.primary }, headerTintColor: colors.card, headerTitleStyle: { fontWeight: '900' } }}>
      <Tabs.Screen name="home" options={{ title: 'Início', tabBarIcon: tabIcon('Home') }} />
      <Tabs.Screen name="orders" options={{ title: strings.orders, tabBarIcon: tabIcon('ClipboardList') }} />
      <Tabs.Screen name="map" options={{ title: 'Mapa', tabBarIcon: tabIcon('Map') }} />
      <Tabs.Screen name="profile" options={{ title: strings.profile, tabBarIcon: tabIcon('CircleUserRound') }} />
      <Tabs.Screen name="professional/[id]" options={{ href: null, title: 'Profissional' }} />
      <Tabs.Screen name="service/[id]" options={{ href: null, title: 'Agendamento' }} />
      <Tabs.Screen name="order/[id]" options={{ href: null, title: 'Detalhes do pedido' }} />
    </Tabs>
  );
}
