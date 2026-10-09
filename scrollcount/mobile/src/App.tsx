import React, { useEffect, useState } from 'react';
import { StatusBar, View, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './navigation/AppNavigator';
import { useAuthStore } from './store/useAuthStore';
import { useSettingsStore } from './store/useSettingsStore';
import { colors } from './theme/theme';
import type { RootStackParamList } from './types';

export default function App() {
  const { initAuth, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const { loadSettings, checkPermissions } = useSettingsStore();
  const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList | null>(null);

  useEffect(() => {
    const initialize = async () => {
      await Promise.all([initAuth(), loadSettings()]);
      const perms = await checkPermissions();

      // If permissions not yet granted, route to Welcome starter screen first
      if (!perms.accessibility || !perms.overlay || !perms.usageAccess) {
        setInitialRoute('Welcome');
      } else if (isAuthenticated) {
        setInitialRoute('MainTabs');
      } else {
        setInitialRoute('Welcome');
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
      <StatusBar barStyle="light-content" backgroundColor={colors.c1} />
      <AppNavigator initialRouteName={initialRoute} />
    </SafeAreaProvider>
  );
}
