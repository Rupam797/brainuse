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
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Feather from 'react-native-vector-icons/Feather';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import {
  ICON_REGISTRY,
  type IconName,
  type VectorLibrary,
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
// Vector icon library component map
// ──────────────────────────────────────────────
const VECTOR_COMPONENTS: Record<VectorLibrary, typeof MaterialCommunityIcons> = {
  MaterialCommunityIcons,
  Ionicons,
  Feather,
  FontAwesome5,
};

// ──────────────────────────────────────────────
// Custom SVG icons (brand, mascot, etc.)
// ──────────────────────────────────────────────
const renderCustomSvg = (
  name: IconName,
  size: number,
  color: string,
  strokeWidth: number,
) => {
  const commonProps = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  switch (name) {
    case 'instagramFavicon':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Defs>
            <SvgLinearGradient id="igGradient" x1="0%" y1="100%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#FCAF45" />
              <Stop offset="25%" stopColor="#FD1D1D" />
              <Stop offset="60%" stopColor="#E1306C" />
              <Stop offset="100%" stopColor="#833AB4" />
            </SvgLinearGradient>
          </Defs>
          <Rect x="1" y="1" width="22" height="22" rx="6.5" fill="url(#igGradient)" />
          <Rect
            x="5"
            y="5"
            width="14"
            height="14"
            rx="4"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            fill="none"
          />
          <Circle cx="12" cy="12" r="3.4" stroke="#FFFFFF" strokeWidth="1.8" fill="none" />
          <Circle cx="15.8" cy="8.2" r="0.9" fill="#FFFFFF" stroke="none" />
        </Svg>
      );

    case 'facebookFavicon':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="11" fill="#1877F2" />
          <Path
            d="M13.5 21V13.5H16L16.4 10.5H13.5V8.6C13.5 7.8 13.8 7.2 15 7.2H16.5V4.6C16.2 4.6 15.2 4.5 14 4.5C11.5 4.5 9.8 6 9.8 8.8V10.5H7.5V13.5H9.8V21H13.5Z"
            fill="#FFFFFF"
          />
        </Svg>
      );

    case 'youtubeFavicon':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="1" y="3.5" width="22" height="17" rx="5" fill="#FF0000" />
          <Path d="M9.5 8L16 12L9.5 16Z" fill="#FFFFFF" />
        </Svg>
      );

    case 'brain':
    case 'mascotFavicon':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M12 4C8.2 4 5.2 6.3 5 9.8C3.8 11.2 3.8 13.5 5 15C5 17.5 7.2 19.5 10 19.8V20H14V19.8C16.8 19.5 19 17.5 19 15C20.2 13.5 20.2 11.2 19 9.8C18.8 6.3 15.8 4 12 4Z"
            fill={color === '#FFB45F' ? '#FFB45F' : 'none'}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Circle
            cx="9"
            cy="11.8"
            r="1.6"
            fill={color === '#FFB45F' ? '#121018' : color}
            stroke="none"
          />
          <Circle
            cx="15"
            cy="11.8"
            r="1.6"
            fill={color === '#FFB45F' ? '#121018' : color}
            stroke="none"
          />
          <Path
            d="M10 14.5C10.6 15.5 13.4 15.5 14 14.5"
            stroke={color === '#FFB45F' ? '#121018' : color}
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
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
// Unified Icon component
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

  // Vector icons from react-native-vector-icons
  const VectorComponent = VECTOR_COMPONENTS[entry.library];
  return (
    <VectorComponent
      name={entry.glyph}
      size={size}
      color={color}
      style={style}
    />
  );
};
