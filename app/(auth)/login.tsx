import { Link, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/button';
import { strings } from '@/i18n/pt-BR';
import { useAuthStore } from '@/store/auth-store';
import { colors, spacing } from '@/theme';
import { sharedStyles } from '@/components/ui';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const { login, signInWithGoogle, error: storeError, loading } = useAuthStore();

  async function handleLogin() {
    setLocalError('');
    if (!email.includes('@') || password.length < 6) {
      setLocalError('Informe um e-mail válido e senha com pelo menos 6 caracteres.');
      return;
    }
    await login(email.trim(), password);
    const { error: err, role: nextRole } = useAuthStore.getState();
    if (err) return;
    router.replace(nextRole === 'freelancer' ? '/(freelancer)/home' : '/(client)/home');
  }

  async function handleGoogleSignIn() {
    setLocalError('');
    await signInWithGoogle();
    const { error: err, role: nextRole } = useAuthStore.getState();
    if (err) return;
    if (nextRole) router.replace(nextRole === 'freelancer' ? '/(freelancer)/home' : '/(client)/home');
  }

  const displayError = localError || storeError;

  return (
    <View style={styles.screen}>
      <Text selectable style={styles.title}>{strings.loginTitle}</Text>
      <TextInput value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder={strings.email} style={sharedStyles.input} />
      <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder={strings.password} style={sharedStyles.input} />
      {!!displayError && <Text selectable style={styles.error}>{displayError}</Text>}
      <Button title={strings.enter} onPress={handleLogin} disabled={loading} />
      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>ou</Text>
        <View style={styles.dividerLine} />
      </View>
      <Button title="Entrar com Google" variant="ghost" onPress={handleGoogleSignIn} disabled={loading} />
      <Link href="/(auth)/register" style={styles.link}>{strings.createAccount}</Link>
      <Link href="/(onboarding)/role-select" style={styles.link}>Trocar perfil</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: spacing.lg, justifyContent: 'center', gap: spacing.md },
  title: { color: colors.primary, fontSize: 34, fontWeight: '900', marginBottom: spacing.md },
  error: { color: colors.danger, fontWeight: '700' },
  link: { color: colors.primary, textAlign: 'center', fontWeight: '800', padding: spacing.sm },
  divider: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { color: colors.textMuted, fontWeight: '700', fontSize: 12 },
});
