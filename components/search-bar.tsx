import { StyleSheet, TextInput, View } from 'react-native';
import { AppIcon } from '@/components/icon';
import { colors, radius, spacing } from '@/theme';

export function SearchBar({ placeholder }: { placeholder: string }) {
  return (
    <View style={styles.wrapper}>
      <AppIcon name="Search" size={20} color={colors.textMuted} />
      <TextInput
        accessibilityLabel={placeholder}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    minHeight: 54,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 15,
  },
});
