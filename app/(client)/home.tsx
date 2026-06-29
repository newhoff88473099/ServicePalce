import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { CategoryChip } from '@/components/category-chip';
import { Card } from '@/components/card';
import { SearchBar } from '@/components/search-bar';
import { ServiceCard } from '@/components/service-card';
import { api } from '@/services/api';
import { strings } from '@/i18n/pt-BR';
import { useAuthStore } from '@/store/auth-store';
import { colors, spacing } from '@/theme';
import { sharedStyles } from '@/components/ui';
import type { IconName } from '@/components/icon';

export default function ClientHome() {
  const profile = useAuthStore((state) => state.profile);
  const firstName = profile?.full_name.split(' ')[0] ?? 'você';

  const services = useQuery({ queryKey: ['services'], queryFn: api.getServices });
  const professionals = useQuery({ queryKey: ['professionals'], queryFn: api.getProfessionals });

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.scroll} contentInsetAdjustmentBehavior="automatic">
      <Text selectable style={styles.hello}>Olá, {firstName}</Text>
      <Text selectable style={sharedStyles.title}>{strings.clientHomeTitle}</Text>
      <SearchBar placeholder={strings.searchPlaceholder} />
      <Card style={styles.promo}>
        <View>
          <Text selectable style={styles.promoTitle}>{strings.promoTitle}</Text>
          <Text selectable style={styles.promoText}>{strings.promoSubtitle}</Text>
        </View>
        <Text style={styles.percent}>%</Text>
      </Card>

      <View style={sharedStyles.between}>
        <Text selectable style={sharedStyles.sectionTitle}>{strings.topServices}</Text>
        <Text selectable style={styles.link}>{strings.seeAll}</Text>
      </View>
      {services.isLoading && <Text selectable style={sharedStyles.muted}>Carregando serviços...</Text>}
      {services.isError && <Text selectable style={sharedStyles.muted}>Não foi possível carregar os serviços.</Text>}
      <View style={styles.grid}>
        {services.data?.map((service) => (
          <Link key={service.id} href={`/(client)/service/${service.id}`} asChild>
            <Pressable style={styles.serviceTile}>
              <CategoryChip title={service.title} icon={(service.icon ?? 'Wrench') as IconName} />
            </Pressable>
          </Link>
        ))}
      </View>

      <Text selectable style={sharedStyles.sectionTitle}>{strings.recommended}</Text>
      {professionals.isLoading && <Text selectable style={sharedStyles.muted}>Carregando profissionais...</Text>}
      {professionals.isError && <Text selectable style={sharedStyles.muted}>Não foi possível carregar os profissionais.</Text>}
      {!professionals.isLoading && !professionals.isError && !professionals.data?.length && (
        <Text selectable style={sharedStyles.muted}>Nenhum profissional disponível no momento.</Text>
      )}
      {professionals.data?.map((professional, index) => (
        <Animated.View key={professional.id} entering={FadeInUp.delay(index * 80)}>
          <Link href={`/(client)/professional/${professional.id}`} asChild>
            <Pressable>
              <ServiceCard professional={professional} />
            </Pressable>
          </Link>
        </Animated.View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hello: { color: colors.textMuted, fontSize: 16, fontWeight: '700' },
  promo: { backgroundColor: colors.accent, minHeight: 118, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  promoTitle: { color: colors.card, fontSize: 25, fontWeight: '900' },
  promoText: { color: colors.card, fontSize: 15, opacity: 0.95 },
  percent: { color: colors.card, fontSize: 62, fontWeight: '900', opacity: 0.35 },
  link: { color: colors.primary, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.md },
  serviceTile: { width: '48%' },
});
