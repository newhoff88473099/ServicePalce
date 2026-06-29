import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/button';
import { sharedStyles } from '@/components/ui';
import { strings } from '@/i18n/pt-BR';
import { useAuthStore } from '@/store/auth-store';
import { colors, spacing } from '@/theme';

function navigateHome() {
  const { role } = useAuthStore.getState();
  router.replace(role === 'freelancer' ? '/(freelancer)/home' : '/(client)/home');
}

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const { register, signInWithGoogle, hydrate, error: storeError, loading, pendingEmailConfirmation } = useAuthStore();

  async function handleRegister() {
    setLocalError('');
    if (!name.trim() || !email.includes('@') || password.length < 6) {
      setLocalError('Preencha nome, e-mail válido e senha com pelo menos 6 caracteres.');
      return;
    }
    await register({ email: email.trim(), password, fullName: name.trim() });
    const { error: err, pendingEmailConfirmation: pending } = useAuthStore.getState();
    if (err || pending) return;
    navigateHome();
  }

  async function handleGoogleSignIn() {
    setLocalError('');
    await signInWithGoogle();
    const { error: err } = useAuthStore.getState();
    if (err) return;
    navigateHome();
  }

  async function handleAlreadyConfirmed() {
    await hydrate();
    const { session } = useAuthStore.getState();
    if (session) navigateHome();
  }

  const displayError = localError || storeError;

  // Email confirmation pending — show instructions
  if (pendingEmailConfirmation) {
    return (
      <View style={styles.screen}>
        <Text selectable style={styles.title}>Confirme seu e-mail</Text>
        <Text selectable style={sharedStyles.muted}>
          Enviamos um link de confirmação para {email}. Clique no link para ativar sua conta.
        </Text>
        <Text selectable style={[sharedStyles.muted, { fontSize: 12 }]}>
          Não recebeu? Verifique a caixa de spam ou aguarde alguns minutos.
        </Text>
        <Button title="Já confirmei, entrar" onPress={handleAlreadyConfirmed} disabled={loading} />
        <Button title="Voltar" variant="ghost" onPress={() => useAuthStore.setState({ pendingEmailConfirmation: false })} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Text selectable style={styles.title}>{strings.registerTitle}</Text>
      <TextInput value={name} onChangeText={setName} placeholder={strings.name} style={sharedStyles.input} />
      <TextInput value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder={strings.email} style={sharedStyles.input} />
      <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder={strings.password} style={sharedStyles.input} />
      {!!displayError && <Text selectable style={styles.error}>{displayError}</Text>}
      <Button title={strings.createAccount} onPress={handleRegister} disabled={loading} />
      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>ou</Text>
        <View style={styles.dividerLine} />
      </View>
      <Button title="Cadastrar com Google" variant="ghost" onPress={handleGoogleSignIn} disabled={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: spacing.lg, justifyContent: 'center', gap: spacing.md },
  title: { color: colors.primary, fontSize: 34, fontWeight: '900', marginBottom: spacing.md },
  error: { color: colors.danger, fontWeight: '700' },
  divider: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { color: colors.textMuted, fontWeight: '700', fontSize: 12 },
});
