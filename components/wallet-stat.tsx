import { StyleSheet, Text, View } from 'react-native';
import { colors, formatCurrency, radius, spacing } from '@/theme';

export function WalletStat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.stat}>
      <Text selectable style={styles.label}>{label}</Text>
      <Text selectable style={styles.value}>{formatCurrency(value)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stat: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: { color: colors.textMuted, fontSize: 12 },
  value: { color: colors.textPrimary, fontSize: 16, fontWeight: '900' },
});
