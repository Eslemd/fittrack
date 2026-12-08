import { Stack, Redirect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../context/AuthContext';
import { Yukleniyor } from '../../components/UI';
import { COLORS } from '../../constants/theme';

export default function AuthLayout() {
  const { user, loading, registering } = useAuth();

  if (loading) return <Yukleniyor />;

  if (user && !registering) {
    return <Redirect href="/dashboard" />;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Stack id="auth" screenOptions={{ headerShown: false }} />
    </SafeAreaView>
  );
}
