import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ReviewCard } from '@/components/review-card';
import { api } from '@/services/api';
import { strings } from '@/i18n/pt-BR';
import { colors, formatCurrency, radius, spacing } from '@/theme';
import { sharedStyles } from '@/components/ui';

export default function ProfessionalDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const professional = useQuery({
    queryKey: ['professional', id],
    queryFn: () => api.getProfessional(id!),
    enabled: !!id,
  });

  const reviews = useQuery({
    queryKey: ['reviews', id],
    queryFn: () => api.getReviews(id!),
    enabled: !!id,
  });

  const pro = professional.data;

  if (professional.isLoading) {
    return (
      <View style={styles.center}>
        <Text selectable style={sharedStyles.muted}>Carregando profissional...</Text>
      </View>
    );
  }

  if (professional.isError || !pro) {
    return (
      <View style={styles.center}>
        <Text selectable style={sharedStyles.muted}>Não foi possível carregar este profissional.</Text>
      </View>
    );
  }

  const initials = pro.profile.full_name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const ratingLabel = pro.rating > 0 ? `${pro.rating.toFixed(1).replace('.', ',')} ★` : 'Sem avaliações';

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.scroll} contentInsetAdjustmentBehavior="automatic">
      <Card style={styles.hero}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text selectable style={styles.name}>{pro.profile.full_name}</Text>
        {pro.service && (
          <Text selectable style={styles.badge}>{pro.service.title}</Text>
        )}
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text selectable style={styles.statValue}>
              {pro.rating > 0 ? pro.rating.toFixed(1).replace('.', ',') : '—'}
            </Text>
            <Text selectable style={sharedStyles.muted}>Nota</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.stat}>
            <Text selectable style={styles.statValue}>{pro.review_count}</Text>
            <Text selectable style={sharedStyles.muted}>Avaliações</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.stat}>
            <Text selectable style={styles.statValue}>{formatCurrency(pro.hourly_rate)}</Text>
            <Text selectable style={sharedStyles.muted}>por hora</Text>
          </View>
        </View>
      </Card>

      {!!pro.bio && (
        <>
          <Text selectable style={sharedStyles.sectionTitle}>Sobre</Text>
          <Card>
            <Text selectable style={styles.bio}>{pro.bio}</Text>
          </Card>
        </>
      )}

      <Card style={styles.availRow}>
        <View style={[styles.dot, { backgroundColor: pro.available ? colors.success : colors.danger }]} />
        <Text selectable style={styles.availText}>
          {pro.available ? 'Disponível para novos serviços' : 'Indisponível no momento'}
        </Text>
      </Card>

      <Button title={strings.scheduleNow} />

      <View style={sharedStyles.between}>
        <Text selectable style={sharedStyles.sectionTitle}>{strings.reviews}</Text>
        <Text selectable style={styles.ratingLabel}>{ratingLabel}</Text>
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
  hero: { alignItems: 'center', gap: spacing.sm },
  avatar: { width: 86, height: 86, borderRadius: radius.pill, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.card, fontSize: 30, fontWeight: '900' },
  name: { color: colors.textPrimary, fontSize: 22, fontWeight: '900' },
  badge: { color: colors.primary, backgroundColor: colors.accentSoft, paddingHorizontal: 14, paddingVertical: 6, borderRadius: radius.pill, fontWeight: '700' },
  stats: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.xs },
  stat: { alignItems: 'center', flex: 1 },
  statValue: { color: colors.textPrimary, fontSize: 18, fontWeight: '900' },
  divider: { width: 1, height: 32, backgroundColor: colors.border },
  bio: { color: colors.textPrimary, lineHeight: 22 },
  availRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 10, height: 10, borderRadius: 99 },
  availText: { color: colors.textPrimary, fontWeight: '700' },
  ratingLabel: { color: colors.accent, fontWeight: '900' },
});
