import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { AppIcon } from '@/components/icon';
import { strings } from '@/i18n/pt-BR';
import { useAuthStore } from '@/store/auth-store';
import { colors, radius, spacing } from '@/theme';
import { sharedStyles } from '@/components/ui';

export default function ClientProfile() {
  const logout = useAuthStore((state) => state.logout);
  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.scroll} contentInsetAdjustmentBehavior="automatic">
      <Card style={styles.profile}>
        <View style={styles.avatar}><AppIcon name="CircleUserRound" color={colors.card} size={42} /></View>
        <Text selectable style={styles.name}>Khalid Santos</Text>
        <Text selectable style={sharedStyles.muted}>Cliente Service Place • São Paulo - SP</Text>
      </Card>
      <Text selectable style={sharedStyles.sectionTitle}>{strings.reviews}</Text>
      <Card>
        <Text selectable style={styles.score}>3,4 ★</Text>
        <Text selectable style={sharedStyles.muted}>24 avaliações em serviços contratados</Text>
      </Card>
      <Button title="Sair" variant="ghost" onPress={logout} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  profile: { alignItems: 'center', gap: spacing.sm },
  avatar: { width: 86, height: 86, borderRadius: radius.pill, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  name: { color: colors.textPrimary, fontSize: 22, fontWeight: '900' },
  score: { color: colors.accent, fontSize: 34, fontWeight: '900' },
});
