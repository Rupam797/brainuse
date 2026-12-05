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

    case 'crown':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M3 18.5h18M4 7.5l4 3.5 4-7 4 7 4-3.5-2 11H6L4 7.5z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill={color}
            fillOpacity={0.25}
          />
          <Circle cx="4.5" cy="7" r="1.2" fill={color} />
          <Circle cx="12" cy="4" r="1.2" fill={color} />
          <Circle cx="19.5" cy="7" r="1.2" fill={color} />
        </Svg>
      );

    case 'medal':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M8.5 2.5L12 8l3.5-5.5M9.5 2.5v4.5M14.5 2.5v4.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle
            cx="12"
            cy="14.5"
            r="6"
            stroke={color}
            strokeWidth={strokeWidth}
            fill={color}
            fillOpacity={0.2}
          />
          <Path
            d="M12 12.2v4.6M9.7 14.5h4.6"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'swords':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          {/* Front blade (tip top-left, hilt bottom-right) */}
          <Path
            d="M14.5 17.5L3 6V3h3l11.5 11.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M13 19l6-6M16 16l4 4M19 21l2-2"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Back blade (tip top-right, hilt bottom-left) */}
          <Path
            d="M14.5 6.5L18 3h3v3l-3.5 3.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M5 14l4 4M7 17l-3 3M3 19l2 2"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'crown':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M5 19h14a1 1 0 0 0 1-1l1-11-4.5 3.5L12 4 7.5 10.5 3 7l1 11a1 1 0 0 0 1 1z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'goalsTarget':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={strokeWidth} />
          <Circle cx="12" cy="12" r="5" stroke={color} strokeWidth={strokeWidth} />
          <Circle cx="12" cy="12" r="1.5" fill={color} />
          <Path d="M12 2v2M12 20v2M2 12h2M20 12h2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
        </Svg>
      );

    case 'insightsChart':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M4 20h16" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Path d="M7 16v-4M12 16V8M17 16v-6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
        </Svg>
      );

    case 'settingsGear':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth={strokeWidth} />
          <Path
            d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'sparkles':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2z"
            fill={color}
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
