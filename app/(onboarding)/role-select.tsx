import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { AppIcon } from '@/components/icon';
import { strings } from '@/i18n/pt-BR';
import { useAuthStore } from '@/store/auth-store';
import { colors, radius, spacing } from '@/theme';
import type { Role } from '@/types';

export default function RoleSelectScreen() {
  const selectedRole = useAuthStore((state) => state.selectedRole);
  const setRole = useAuthStore((state) => state.setRole);

  const option = (value: Role, title: string) => (
    <Pressable onPress={() => setRole(value)} style={[styles.option, selectedRole === value && styles.selected]}>
      <AppIcon name={value === 'client' ? 'Home' : 'BriefcaseBusiness'} size={28} color={selectedRole === value ? colors.card : colors.primary} />
      <Text selectable style={[styles.optionText, selectedRole === value && styles.selectedText]}>{title}</Text>
    </Pressable>
  );

  return (
    <View style={styles.screen}>
      <Text selectable style={styles.title}>{strings.roleTitle}</Text>
      <View style={{ gap: spacing.md }}>
        {option('freelancer', strings.roleFreelancer)}
        {option('client', strings.roleClient)}
      </View>
      <Button title={strings.continue} onPress={() => router.push('/(auth)/login')} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: spacing.lg, justifyContent: 'center', gap: spacing.xl },
  title: { color: colors.textPrimary, fontSize: 30, fontWeight: '900', textAlign: 'center' },
  option: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.border, padding: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionText: { color: colors.textPrimary, fontSize: 17, fontWeight: '800' },
  selectedText: { color: colors.card },
});
