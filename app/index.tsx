import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuthStore } from '@/store/auth-store';
import { colors } from '@/theme';

export default function Index() {
  const { session, role, loading } = useAuthStore();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!session) return <Redirect href="/(onboarding)/slides" />;
  return <Redirect href={role === 'freelancer' ? '/(freelancer)/home' : '/(client)/home'} />;
}
