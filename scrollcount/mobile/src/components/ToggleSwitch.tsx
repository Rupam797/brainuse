import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../theme/theme';

interface ToggleSwitchProps {
  value: boolean;
  onValueChange: () => void;
  disabled?: boolean;
  activeColor?: string;
}

const TRACK_WIDTH = 50;
const TRACK_HEIGHT = 30;
const PADDING = 3;
const THUMB_SIZE = 24;
const TRAVEL = TRACK_WIDTH - PADDING * 2 - THUMB_SIZE; // 20

/**
 * Custom rounded pill toggle switch matching the iOS-style pill proportions
 * using Brainuse coral accents instead of Android Material defaults or blue.
 */
export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  value,
  onValueChange,
  disabled = false,
  activeColor,
}) => {
  const { isDark } = useTheme();
  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: value ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [value, anim]);

  const onTrack = activeColor || '#FA8572';
  const offTrack = isDark ? '#2E2E30' : '#D8D3CA';

  const trackBackground = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [offTrack, onTrack],
  });

  const thumbTranslateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, TRAVEL],
  });

  return (
    <Pressable
      onPress={onValueChange}
      disabled={disabled}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      style={{ opacity: disabled ? 0.5 : 1 }}
    >
      <Animated.View style={[styles.track, { backgroundColor: trackBackground }]}>
        <Animated.View
          style={[
            styles.thumb,
            { transform: [{ translateX: thumbTranslateX }] },
          ]}
        />
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    padding: PADDING,
    justifyContent: 'center',
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 2.5,
    elevation: 2,
  },
});
