import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ReviewCard } from '@/components/review-card';
import { api } from '@/services/api';
import { strings } from '@/i18n/pt-BR';
import { colors, formatCurrency, spacing } from '@/theme';
import { sharedStyles } from '@/components/ui';

export default function ServiceDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();

  // id is a services.id UUID — find the top-rated professional offering this service
  const professional = useQuery({
    queryKey: ['professional-for-service', id],
    queryFn: () => api.getProfessionalForService(id!),
    enabled: !!id,
  });

  const pro = professional.data;

  // Only fetch reviews once we have the professional's own UUID
  const reviews = useQuery({
    queryKey: ['reviews', pro?.id],
    queryFn: () => api.getReviews(pro!.id),
    enabled: !!pro?.id,
  });

  if (professional.isLoading) {
    return (
      <View style={styles.center}>
        <Text selectable style={sharedStyles.muted}>Carregando profissional...</Text>
      </View>
    );
  }

  if (professional.isError) {
    return (
      <View style={styles.center}>
        <Text selectable style={sharedStyles.muted}>Não foi possível carregar este serviço.</Text>
      </View>
    );
  }

  if (!pro) {
    return (
      <View style={styles.center}>
        <Text selectable style={sharedStyles.muted}>Nenhum profissional disponível para este serviço no momento.</Text>
      </View>
    );
  }

  const ratingLabel = pro.rating > 0 ? pro.rating.toFixed(1).replace('.', ',') + ' ★' : 'Sem avaliações';

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.scroll} contentInsetAdjustmentBehavior="automatic">
      <Text selectable style={sharedStyles.title}>{pro.service?.title ?? 'Serviço'}</Text>
      <Card style={{ gap: spacing.md }}>
        <Text selectable style={styles.name}>{pro.profile.full_name}</Text>
        <Text selectable style={sharedStyles.muted}>{pro.bio}</Text>
        <Text selectable style={styles.price}>{formatCurrency(pro.hourly_rate)}</Text>
        <View style={styles.schedule}>
          <Text selectable style={styles.slot}>Escolha a data</Text>
          <Text selectable style={styles.slot}>Escolha o horário</Text>
        </View>
        <Button title={strings.scheduleNow} />
      </Card>
      <View style={sharedStyles.between}>
        <Text selectable style={sharedStyles.sectionTitle}>{strings.reviews}</Text>
        <Text selectable style={styles.rating}>{ratingLabel}</Text>
      </View>
      {reviews.isLoading && <Text selectable style={sharedStyles.muted}>Carregando avaliações...</Text>}
      {reviews.isError && <Text selectable style={sharedStyles.muted}>Não foi possível carregar as avaliações.</Text>}
      {!reviews.isLoading && !reviews.isError && !reviews.data?.length && (
        <Text selectable style={sharedStyles.muted}>Nenhuma avaliação ainda.</Text>
      )}
      {reviews.data?.map((review) => <ReviewCard key={review.id} review={review} />)}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg, padding: spacing.lg },
  name: { color: colors.textPrimary, fontSize: 22, fontWeight: '900' },
  price: { color: colors.primary, fontSize: 24, fontWeight: '900' },
  schedule: { flexDirection: 'row', gap: spacing.sm },
  slot: { flex: 1, backgroundColor: colors.accentSoft, color: colors.accent, borderRadius: 12, padding: spacing.md, textAlign: 'center', fontWeight: '900' },
  rating: { color: colors.accent, fontWeight: '900' },
});
