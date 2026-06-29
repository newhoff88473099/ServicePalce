import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { colors, formatCurrency, formatDate, radius, spacing } from '@/theme';
import type { Order } from '@/types';
import { strings } from '@/i18n/pt-BR';

type Props = {
  order: Order;
  compact?: boolean;
  onCancel?: () => void;
  onDetails?: () => void;
};

export function OrderCard({ order, compact = false, onCancel, onDetails }: Props) {
  return (
    <Card style={styles.card}>
      <View style={styles.dateBadge}>
        <Text selectable style={styles.dateText}>{formatDate(order.scheduled_at ?? order.created_at).slice(0, 5)}</Text>
      </View>
      <View style={{ flex: 1, gap: 6 }}>
        <Text selectable style={styles.title}>{order.title}</Text>
        <Text selectable style={styles.muted}>{order.description}</Text>
        <Text selectable style={styles.price}>{formatCurrency(order.price)} • {order.address}</Text>
        {!compact && (
          <View style={styles.actions}>
            <Button title={strings.cancelBooking} variant="ghost" style={styles.button} onPress={onCancel} />
            <Button title={strings.details} variant="accent" style={styles.button} onPress={onDetails} />
          </View>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: spacing.md },
  dateBadge: {
    width: 56,
    height: 62,
    borderRadius: radius.md,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateText: { color: colors.accent, fontWeight: '900' },
  title: { color: colors.textPrimary, fontSize: 16, fontWeight: '800' },
  muted: { color: colors.textMuted, lineHeight: 19 },
  price: { color: colors.primary, fontWeight: '800' },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  button: { flex: 1, minHeight: 42, paddingHorizontal: spacing.sm },
});
