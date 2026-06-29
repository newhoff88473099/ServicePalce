import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { sharedStyles } from '@/components/ui';
import { strings } from '@/i18n/pt-BR';
import { api } from '@/services/api';
import { colors, formatCurrency, formatDate, spacing } from '@/theme';

const statusLabel: Record<string, string> = {
  pending: 'Aguardando',
  accepted: 'Aceito',
  in_progress: 'Em andamento',
  completed: 'Concluído',
  cancelled: 'Cancelado',
};

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();

  const order = useQuery({
    queryKey: ['order', id],
    queryFn: () => api.getOrderById(id),
    enabled: !!id,
  });

  const cancelMutation = useMutation({
    mutationFn: api.cancelOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', id] });
      router.back();
    },
  });

  if (order.isLoading) {
    return (
      <View style={styles.center}>
        <Text selectable style={sharedStyles.muted}>Carregando pedido...</Text>
      </View>
    );
  }

  if (order.isError || !order.data) {
    return (
      <View style={styles.center}>
        <Text selectable style={sharedStyles.muted}>Não foi possível carregar este pedido.</Text>
        <Button title="Voltar" variant="ghost" onPress={() => router.back()} />
      </View>
    );
  }

  const item = order.data;

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.scroll} contentInsetAdjustmentBehavior="automatic">
      <Text selectable style={sharedStyles.title}>{item.title}</Text>
      <Card style={{ gap: spacing.sm }}>
        <Text selectable style={styles.status}>{statusLabel[item.status] ?? item.status}</Text>
        {!!item.description && (
          <>
            <Text selectable style={styles.label}>Descrição</Text>
            <Text selectable style={styles.value}>{item.description}</Text>
          </>
        )}
        <Text selectable style={styles.label}>Cliente</Text>
        <Text selectable style={styles.value}>{item.client_name}</Text>
        {!!item.address && (
          <>
            <Text selectable style={styles.label}>Endereço</Text>
            <Text selectable style={styles.value}>{item.address}</Text>
          </>
        )}
        {!!item.scheduled_at && (
          <>
            <Text selectable style={styles.label}>Data agendada</Text>
            <Text selectable style={styles.value}>{formatDate(item.scheduled_at)}</Text>
          </>
        )}
        <Text selectable style={styles.price}>{formatCurrency(item.price)}</Text>
      </Card>
      {item.can_cancel && (
        <Button
          title={strings.cancelBooking}
          variant="accent"
          onPress={() =>
            Alert.alert('Cancelar reserva', 'Deseja cancelar esta reserva?', [
              { text: 'Voltar', style: 'cancel' },
              {
                text: 'Cancelar reserva',
                style: 'destructive',
                onPress: () => cancelMutation.mutate(item.id),
              },
            ])
          }
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  status: { color: colors.primary, fontWeight: '900', fontSize: 15 },
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '700', marginTop: spacing.xs },
  value: { color: colors.textPrimary, fontSize: 16, fontWeight: '800' },
  price: { color: colors.primary, fontSize: 24, fontWeight: '900', marginTop: spacing.sm },
});
