import { useQuery } from '@tanstack/react-query';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ReviewCard } from '@/components/review-card';
import { sharedStyles } from '@/components/ui';
import { strings } from '@/i18n/pt-BR';
import { api } from '@/services/api';
import { useAuthStore } from '@/store/auth-store';
import { colors, radius, spacing } from '@/theme';

export default function FreelancerProfile() {
  const profile = useAuthStore((state) => state.profile);
  const logout = useAuthStore((state) => state.logout);

  const reviews = useQuery({ queryKey: ['reviews'], queryFn: () => api.getReviews() });

  const initials = profile?.full_name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() ?? '?';

  const location = [profile?.city, profile?.state].filter(Boolean).join(' - ') || 'Brasil';

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.scroll} contentInsetAdjustmentBehavior="automatic">
      <Card style={styles.profile}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text selectable style={styles.name}>{profile?.full_name ?? 'Profissional'}</Text>
        <Text selectable style={sharedStyles.muted}>{location}</Text>
      </Card>
      <Text selectable style={sharedStyles.sectionTitle}>{strings.reviews}</Text>
      {reviews.isLoading && <Text selectable style={sharedStyles.muted}>Carregando avaliações...</Text>}
      {reviews.isError && <Text selectable style={sharedStyles.muted}>Não foi possível carregar as avaliações.</Text>}
      {!reviews.isLoading && !reviews.isError && !reviews.data?.length && (
        <Text selectable style={sharedStyles.muted}>Nenhuma avaliação ainda.</Text>
      )}
      {reviews.data?.map((review) => <ReviewCard key={review.id} review={review} />)}
      <Button title="Sair" variant="ghost" onPress={logout} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  profile: { alignItems: 'center', gap: spacing.sm },
  avatar: { width: 86, height: 86, borderRadius: radius.pill, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.card, fontSize: 24, fontWeight: '900' },
  name: { color: colors.textPrimary, fontSize: 22, fontWeight: '900' },
});
