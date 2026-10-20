import React from 'react';
import { StyleSheet, ViewStyle, StyleProp, StatusBar } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../theme/theme';

interface AppBackgroundProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const AppBackground: React.FC<AppBackgroundProps> = ({ children, style }) => {
  const { colors, isDark } = useTheme();

  return (
    <LinearGradient
      colors={[...colors.bgGradient]}
      locations={
        isDark
          ? [0, 0.22, 0.48, 0.74, 1.0]
          : [0, 0.18, 0.38, 0.58, 0.78, 1.0]
      }
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={[styles.gradient, style]}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />
      {children}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
});
