import React from 'react';
import Svg, {
  Path,
  Circle,
  Rect,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from 'react-native-svg';
import { StyleProp, ViewStyle, View } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import {
  ICON_REGISTRY,
  type IconName,
} from '../lib/iconRegistry';

export type { IconName } from '../lib/iconRegistry';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  style?: StyleProp<ViewStyle>;
}

// ──────────────────────────────────────────────
// Custom SVG icons (brand favicons)
// ──────────────────────────────────────────────
const renderCustomSvg = (
  name: IconName,
  size: number,
  color: string,
  strokeWidth: number,
) => {
  switch (name) {
    case 'instagramFavicon':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Defs>
            <SvgLinearGradient id="igGradient" x1="0%" y1="100%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#FCAF45" />
              <Stop offset="30%" stopColor="#FD1D1D" />
              <Stop offset="65%" stopColor="#E1306C" />
              <Stop offset="100%" stopColor="#833AB4" />
            </SvgLinearGradient>
          </Defs>
          <Rect x="0" y="0" width="24" height="24" rx="6.5" fill="url(#igGradient)" />
          <Rect
            x="4.5"
            y="4.5"
            width="15"
            height="15"
            rx="4.2"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            fill="none"
          />
          <Circle cx="12" cy="12" r="3.7" stroke="#FFFFFF" strokeWidth="1.8" fill="none" />
          <Circle cx="16.2" cy="7.8" r="1.1" fill="#FFFFFF" />
        </Svg>
      );

    case 'facebookFavicon':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="12" fill="#1877F2" />
          <Path
            d="M13.6 22V13.8H16.3L16.7 10.6H13.6V8.6C13.6 7.7 13.9 7.1 15.2 7.1H16.8V4.2C16.5 4.2 15.4 4.1 14.1 4.1C11.3 4.1 9.4 5.8 9.4 8.9V10.6H6.8V13.8H9.4V22H13.6Z"
            fill="#FFFFFF"
          />
        </Svg>
      );

    case 'youtubeFavicon':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="0" y="3.5" width="24" height="17" rx="5" fill="#FF0000" />
          <Path d="M9.5 8L16 12L9.5 16Z" fill="#FFFFFF" />
        </Svg>
      );

    case 'brandEmblem':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Defs>
            <SvgLinearGradient id="emblemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#FFC837" />
              <Stop offset="100%" stopColor="#FF8008" />
            </SvgLinearGradient>
          </Defs>
          <Circle cx="12" cy="12" r="10" stroke="url(#emblemGrad)" strokeWidth="1.8" fill="#1A1820" />
          <Path
            d="M12 5.5L14 9.5L18.5 10L15 13.5L16 18L12 15.8L8 18L9 13.5L5.5 10L10 9.5L12 5.5Z"
            fill="url(#emblemGrad)"
          />
        </Svg>
      );

    default:
      return null;
  }
};

// ──────────────────────────────────────────────
// Unified Icon component powered by FontAwesome
// ──────────────────────────────────────────────
export const Icon: React.FC<IconProps> = ({
  name,
  size = 24,
  color = '#FFFFFF',
  strokeWidth = 2,
  style,
}) => {
  const entry = ICON_REGISTRY[name];

  if (!entry) {
    // Fallback: render a placeholder square
    return (
      <View
        style={[
          {
            width: size,
            height: size,
            backgroundColor: 'rgba(255,0,0,0.15)',
            borderRadius: 4,
          },
          style,
        ]}
      />
    );
  }

  // Custom SVG icons
  if (entry.type === 'custom') {
    const svgElement = renderCustomSvg(name, size, color, strokeWidth);
    if (!svgElement) {
      return null;
    }
    return style ? <View style={style}>{svgElement}</View> : svgElement;
  }

  // Vector icon from react-native-vector-icons/FontAwesome
  return (
    <FontAwesome
      name={entry.glyph}
      size={size}
      color={color}
      style={style}
    />
  );
};
