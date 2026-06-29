import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { AppIcon } from '@/components/icon';
import { strings } from '@/i18n/pt-BR';
import { useAuthStore } from '@/store/auth-store';
import { colors, radius, spacing } from '@/theme';

export default function WelcomeScreen() {
  const setRole = useAuthStore((state) => state.setRole);

  return (
    <View style={styles.screen}>
      <View style={styles.brand}>
        <View style={styles.logo}><AppIcon name="Wrench" size={42} color={colors.accent} /></View>
        <Text selectable style={styles.name}>{strings.appName}</Text>
        <Text selectable style={styles.subtitle}>{strings.welcomeSubtitle}</Text>
      </View>
      <View style={styles.actions}>
        <Link href="/(auth)/register" asChild>
          <Button title={strings.clientSignup} onPress={() => setRole('client')} />
        </Link>
        <Link href="/(auth)/register" asChild>
          <Button title={strings.freelancerSignup} variant="accent" onPress={() => setRole('freelancer')} />
        </Link>
        <Link href="/(auth)/login" asChild>
          <Button title={strings.enter} variant="ghost" />
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: spacing.lg, justifyContent: 'center', gap: spacing.xl },
  brand: { alignItems: 'center', gap: spacing.md },
  logo: { width: 96, height: 96, borderRadius: radius.lg, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  name: { color: colors.primary, fontSize: 34, fontWeight: '900' },
  subtitle: { color: colors.textMuted, fontSize: 16, textAlign: 'center', lineHeight: 24 },
  actions: { gap: spacing.md },
});
