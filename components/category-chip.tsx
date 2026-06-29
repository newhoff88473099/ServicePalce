import { StyleSheet, Text, View } from 'react-native';
import { AppIcon, type IconName } from '@/components/icon';
import { colors, radius, spacing } from '@/theme';

export function CategoryChip({ title, icon }: { title: string; icon: IconName }) {
  return (
    <View style={styles.chip}>
      <View style={styles.iconCircle}>
        <AppIcon name={icon} size={22} color={colors.primary} />
      </View>
      <Text selectable style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    width: '100%',
    minHeight: 128,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 20,
    textAlign: 'center',
    flexShrink: 1,
  },
});
