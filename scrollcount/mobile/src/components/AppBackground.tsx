import React from 'react';
import { StyleSheet, ViewStyle, StyleProp, StatusBar, Platform, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/theme';

interface AppBackgroundProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  safeTop?: boolean;
}

export const AppBackground: React.FC<AppBackgroundProps> = ({
  children,
  style,
  safeTop = true,
}) => {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  // On Android with translucent status bar, React Native's standard SafeAreaView does NOT
  // add status bar height, causing top headers to collide with time, wifi & battery icons.
  // We safely pad the status bar on Android while letting iOS SafeAreaView do its work.
  const androidStatusBarHeight = StatusBar.currentHeight ?? 36;
  const topInset = safeTop
    ? Platform.select({
        android: Math.max(insets.top, androidStatusBarHeight),
        ios: 0,
        default: 0,
      })
    : 0;

  if (!isDark) {
    return (
      <View style={[styles.solidContainerLight, style]}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor="#FAF8F5"
          translucent={Platform.OS === 'android'}
        />
        <View style={[styles.innerContainer, { paddingTop: topInset }]}>
          {children}
        </View>
      </View>
    );
  }

  return (
    <LinearGradient
      colors={[...colors.bgGradient]}
      locations={[0, 0.22, 0.48, 0.74, 1.0]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={[styles.gradient, style]}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />
      <View style={[styles.innerContainer, { paddingTop: topInset }]}>
        {children}
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  solidContainerLight: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  gradient: {
    flex: 1,
  },
  innerContainer: {
    flex: 1,
  },
});
