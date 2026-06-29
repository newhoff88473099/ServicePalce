import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { OrderCard } from '@/components/order-card';
import { api } from '@/services/api';
import { strings } from '@/i18n/pt-BR';
import { colors, radius, spacing } from '@/theme';
import { sharedStyles } from '@/components/ui';
import type { OrderStatusGroup } from '@/types';

const tabs: { label: string; value: OrderStatusGroup }[] = [
  { label: strings.ongoing, value: 'ongoing' },
  { label: strings.active, value: 'active' },
  { label: strings.done, value: 'done' },
];

export default function ClientOrders() {
  const [active, setActive] = useState<OrderStatusGroup>('ongoing');
  const queryClient = useQueryClient();
  const orders = useQuery({
    queryKey: ['orders', active],
    queryFn: () => api.getOrders(active),
  });
  const cancelMutation = useMutation({
    mutationFn: api.cancelOrder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders'] }),
  });

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.scroll} contentInsetAdjustmentBehavior="automatic">
      <View style={styles.tabs}>
        {tabs.map((tab) => (
          <Pressable key={tab.value} onPress={() => setActive(tab.value)} style={[styles.tab, active === tab.value && styles.activeTab]}>
            <Text style={[styles.tabText, active === tab.value && styles.activeText]}>{tab.label}</Text>
          </Pressable>
        ))}
      </View>
      {orders.data?.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          onCancel={() =>
            Alert.alert('Cancelar reserva', 'Deseja cancelar esta reserva?', [
              { text: 'Voltar', style: 'cancel' },
              { text: 'Cancelar reserva', style: 'destructive', onPress: () => cancelMutation.mutate(order.id) },
            ])
          }
          onDetails={() => router.push(`/(client)/order/${order.id}` as never)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: radius.pill, padding: 4, gap: 4 },
  tab: { flex: 1, minHeight: 42, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xs },
  activeTab: { backgroundColor: colors.primary },
  tabText: { color: colors.textMuted, fontWeight: '800', fontSize: 12 },
  activeText: { color: colors.card },
});
