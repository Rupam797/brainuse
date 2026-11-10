import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle, TouchableOpacity } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface BrandHeaderProps {
  title?: string;
  rightAction?: React.ReactNode;
  onPressLogo?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const BrainLogoIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = '#C0503B',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18ZM12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18ZM15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4M17.599 6.5a3 3 0 0 0 .399-1.375M6.003 5.125A3 3 0 0 0 6.401 6.5M3.477 10.896a4 4 0 0 1 .585-.396M19.938 10.5a4 4 0 0 1 .585.396M6 18a4 4 0 0 1-1.967-.516M19.967 17.484A4 4 0 0 1 18 18"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const BrandHeader: React.FC<BrandHeaderProps> = ({
  title = 'BRAINUSE',
  rightAction,
  onPressLogo,
  style,
}) => {
  return (
    <View style={[styles.headerContainer, style]}>
      <TouchableOpacity
        style={styles.brandGroup}
        onPress={onPressLogo}
        disabled={!onPressLogo}
        activeOpacity={0.8}
      >
        <View style={styles.logoBadge}>
          <BrainLogoIcon size={20} color="#C0503B" />
        </View>
        <Text style={styles.brandTitle}>{title}</Text>
      </TouchableOpacity>

      {rightAction ? <View style={styles.rightGroup}>{rightAction}</View> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: 'transparent',
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F9ECE7',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(192, 80, 59, 0.1)',
  },
  brandTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#1E2022',
    letterSpacing: 1.2,
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});

