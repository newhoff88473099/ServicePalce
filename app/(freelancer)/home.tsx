import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { OrderCard } from '@/components/order-card';
import { api } from '@/services/api';
import { strings } from '@/i18n/pt-BR';
import { colors, spacing } from '@/theme';
import { sharedStyles } from '@/components/ui';

export default function FreelancerHome() {
  const orders = useQuery({ queryKey: ['orders'], queryFn: () => api.getOrders() });

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.scroll} contentInsetAdjustmentBehavior="automatic">
      <Text selectable style={sharedStyles.title}>{strings.freelancerHero}</Text>
      <Card style={styles.banner}>
        <Text selectable style={styles.bannerTitle}>{strings.freeTime}</Text>
        <Text selectable style={styles.bannerText}>Pedidos próximos esperam por profissionais qualificados.</Text>
      </Card>
      <View style={sharedStyles.between}>
        <Text selectable style={sharedStyles.sectionTitle}>{strings.newOrders}</Text>
        <Link href="/(freelancer)/post-ad" asChild>
          <Button title={strings.addNew} variant="accent" style={styles.smallButton} />
        </Link>
      </View>
      {orders.isLoading && <Text selectable style={sharedStyles.muted}>Carregando pedidos...</Text>}
      {orders.isError && <Text selectable style={sharedStyles.muted}>Não foi possível carregar os pedidos.</Text>}
      {!orders.isLoading && !orders.isError && !orders.data?.length && (
        <Text selectable style={sharedStyles.muted}>Nenhum pedido no momento.</Text>
      )}
      {orders.data?.map((order) => <OrderCard key={order.id} order={order} compact />)}
      <Card style={styles.mapPreview}>
        <Text selectable style={styles.mapTitle}>Mapa de pedidos disponíveis</Text>
        <Text selectable style={sharedStyles.muted}>Vila Mariana, Pinheiros e Moema têm alta demanda hoje.</Text>
        <Button title={strings.seeOrders} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: colors.primary, gap: spacing.sm },
  bannerTitle: { color: colors.card, fontSize: 22, fontWeight: '900' },
  bannerText: { color: colors.card, opacity: 0.9 },
  smallButton: { minHeight: 40, paddingHorizontal: spacing.md },
  mapPreview: { minHeight: 170, justifyContent: 'center', gap: spacing.md },
  mapTitle: { color: colors.textPrimary, fontSize: 19, fontWeight: '900' },
});
