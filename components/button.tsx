import { Pressable, StyleSheet, Text, type PressableProps } from 'react-native';
import { colors, radius, spacing } from '@/theme';

type Props = PressableProps & {
  title: string;
  variant?: 'primary' | 'accent' | 'ghost';
};

export function Button({ title, variant = 'primary', style, ...props }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && styles.pressed,
        typeof style === 'function' ? style({ pressed }) : style,
      ]}
      {...props}
    >
      <Text style={[styles.text, variant === 'ghost' && styles.ghostText]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  primary: { backgroundColor: colors.primary },
  accent: { backgroundColor: colors.accent },
  ghost: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  pressed: { opacity: 0.82 },
  text: { color: colors.card, fontSize: 16, fontWeight: '800' },
  ghostText: { color: colors.primary },
});
