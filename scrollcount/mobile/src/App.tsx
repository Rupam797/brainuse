import React, { useEffect, useState } from 'react';
import { StatusBar, View, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './navigation/AppNavigator';
import { useAuthStore } from './store/useAuthStore';
import { useSettingsStore } from './store/useSettingsStore';
import { useLeaderboardStore } from './store/useLeaderboardStore';
import { colors } from './theme/theme';
import type { RootStackParamList } from './types';

export default function App() {
  const { initAuth, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const { loadSettings, checkPermissions } = useSettingsStore();
  const initDeepLinking = useLeaderboardStore((s) => s.initDeepLinking);
  const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList | null>(null);

  useEffect(() => {
    const cleanupDeepLinks = initDeepLinking();
    return () => {
      cleanupDeepLinks();
    };
  }, [initDeepLinking]);

  useEffect(() => {
    const initialize = async () => {
      await Promise.all([initAuth(), loadSettings()]);
      const perms = await checkPermissions();

      if (!isAuthenticated) {
        // Not logged in — go to Welcome (which leads to Register/Login)
        setInitialRoute('Welcome');
      } else if (!perms.accessibility || !perms.overlay || !perms.usageAccess) {
        // Logged in but permissions not granted
        setInitialRoute('Onboarding');
      } else {
        // Logged in + all permissions granted
        setInitialRoute('MainTabs');
      }
    };

    initialize();
  }, [isAuthenticated]);

  if (authLoading || !initialRoute) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.c1,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator size="large" color={colors.white} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <AppNavigator initialRouteName={initialRoute} />
    </SafeAreaProvider>
  );
}
