import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, formatCurrency, radius, spacing } from '@/theme';
import type { Plan } from '@/types';
import { strings } from '@/i18n/pt-BR';

export function PlanCard({ plan, selected, onPress }: { plan: Plan; selected: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.card, selected && styles.selected]}>
      <View style={styles.header}>
        <Text selectable style={styles.hours}>{plan.hours}h</Text>
        {plan.popular && <Text selectable style={styles.badge}>{strings.popular}</Text>}
      </View>
      <Text selectable style={styles.price}>{formatCurrency(plan.price)}</Text>
      <Text selectable style={styles.muted}>{strings.validYear}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  selected: { borderColor: colors.primary, backgroundColor: '#F0F8F5' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hours: { color: colors.textPrimary, fontSize: 24, fontWeight: '900' },
  badge: { backgroundColor: colors.accent, color: colors.card, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4, fontSize: 12, fontWeight: '900' },
  price: { color: colors.primary, fontSize: 22, fontWeight: '900' },
  muted: { color: colors.textMuted },
});
