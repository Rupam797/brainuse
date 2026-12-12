import React from 'react';
import { Text, View, Animated } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import type { RootStackParamList, TabParamList } from '../types';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { AnalyticsScreen } from '../screens/AnalyticsScreen';
import { ShareScreen } from '../screens/ShareScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { PrivacyPolicyScreen } from '../screens/PrivacyPolicyScreen';
import { WidgetPromptScreen } from '../screens/WidgetPromptScreen';
import { SubscriptionScreen } from '../screens/SubscriptionScreen';
import { Icon, type IconName } from '../components/Icon';

import { colors, fontSize, useTheme } from '../theme/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator<TabParamList>();

const AuthNavigator = () => {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
};

const TabIcon = ({
  label,
  focused,
  icon,
  hasBadge,
}: {
  label: string;
  focused: boolean;
  icon: IconName;
  hasBadge?: boolean;
}) => {
  const { isDark, colors: themeColors } = useTheme();
  const scaleAnim = React.useRef(new Animated.Value(focused ? 1.08 : 1)).current;
  const badgePulse = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: focused ? 1.08 : 1,
      useNativeDriver: true,
      friction: 6,
      tension: 100,
    }).start();
  }, [focused, scaleAnim]);

  React.useEffect(() => {
    if (hasBadge) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(badgePulse, {
            toValue: 1.35,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(badgePulse, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [badgePulse, hasBadge]);

  const activeColor = '#FA8572';
  const inactiveColor = '#777777';

  return (
    <Animated.View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ scale: scaleAnim }],
      }}
    >
      <View style={{ position: 'relative' }}>
        <Icon
          name={icon}
          size={24}
          color={focused ? activeColor : inactiveColor}
          strokeWidth={focused ? 2.4 : 1.8}
        />
        {hasBadge && (
          <Animated.View
            style={{
              position: 'absolute',
              top: -2,
              right: -5,
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: '#FF3B30',
              transform: [{ scale: badgePulse }],
              shadowColor: '#FF3B30',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.9,
              shadowRadius: 4,
              elevation: 4,
            }}
          />
        )}
      </View>
      <Text
        style={{
          fontSize: 11,
          color: focused ? activeColor : inactiveColor,
          fontWeight: focused ? '700' : '500',
          marginTop: 4,
          letterSpacing: 0.3,
        }}
      >
        {label}
      </Text>
    </Animated.View>
  );
};

const MainTabsNavigator = () => {
  const { isDark } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: isDark ? '#000000' : '#FFFFFF',
          borderTopColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
          elevation: 16,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: isDark ? 0.45 : 0.08,
          shadowRadius: 10,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Home" focused={focused} icon="home" />
          ),
        }}
      />
      <Tab.Screen
        name="Analytics"
        component={AnalyticsScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Insights" focused={focused} icon="insightsChart" />
          ),
        }}
      />
      <Tab.Screen
        name="Share"
        component={ShareScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Battle" focused={focused} icon="swords" />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Settings" focused={focused} icon="settingsGear" />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

interface AppNavigatorProps {
  initialRouteName: keyof RootStackParamList;
}

export const AppNavigator: React.FC<AppNavigatorProps> = ({ initialRouteName }) => {
  const { isDark, colors: themeColors } = useTheme();
  const baseTheme = isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: themeColors.c1,
      background: themeColors.bgSolid,
      card: themeColors.card,
      text: themeColors.textPrimary,
      border: themeColors.border,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        initialRouteName={initialRouteName}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="WidgetPrompt" component={WidgetPromptScreen} />
        <Stack.Screen name="Auth" component={AuthNavigator} />
        <Stack.Screen name="MainTabs" component={MainTabsNavigator} />
        <Stack.Screen
          name="PrivacyPolicy"
          component={PrivacyPolicyScreen}
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="Subscription"
          component={SubscriptionScreen}
          options={{ presentation: 'modal' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
