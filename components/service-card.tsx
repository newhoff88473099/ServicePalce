import { StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/card';
import { colors, formatCurrency, radius, spacing } from '@/theme';
import type { ProfessionalWithProfile } from '@/types';

export function ServiceCard({ professional }: { professional: ProfessionalWithProfile }) {
  const initials = professional.profile.full_name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <Card style={styles.card}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text selectable style={styles.name}>{professional.profile.full_name}</Text>
        <Text selectable style={styles.muted}>{professional.bio}</Text>
        <View style={styles.row}>
          <Text selectable style={styles.badge}>{professional.service?.title ?? ''}</Text>
          <Text selectable style={styles.rating}>★ {professional.rating.toFixed(1)}</Text>
          <Text selectable style={styles.price}>{formatCurrency(professional.hourly_rate)}</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: spacing.md },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.card, fontWeight: '900' },
  name: { color: colors.textPrimary, fontSize: 16, fontWeight: '800' },
  muted: { color: colors.textMuted, lineHeight: 19 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
  badge: { color: colors.primary, backgroundColor: colors.accentSoft, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill, fontWeight: '700' },
  rating: { color: colors.accent, fontWeight: '800' },
  price: { color: colors.textPrimary, fontWeight: '800' },
});
