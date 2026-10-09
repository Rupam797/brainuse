import React from 'react';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';
import { StyleProp, ViewStyle } from 'react-native';

export type IconName =
  | 'home'
  | 'chart'
  | 'share'
  | 'settings'
  | 'clock'
  | 'bolt'
  | 'flame'
  | 'trophy'
  | 'phone'
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'chevronRight'
  | 'chevronDown'
  | 'heart'
  | 'lock'
  | 'image'
  | 'message'
  | 'arrowRight'
  | 'check';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  style?: StyleProp<ViewStyle>;
}

export const Icon: React.FC<IconProps> = ({
  name,
  size = 24,
  color = '#FFFFFF',
  strokeWidth = 2,
  style,
}) => {
  const commonProps = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  const renderPath = () => {
    switch (name) {
      case 'home':
        return (
          <>
            <Path
              d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 20V10.5z"
              {...commonProps}
            />
            <Path d="M9 21v-6a1 1 0 011-1h4a1 1 0 011 1v6" {...commonProps} />
          </>
        );

      case 'chart':
        return (
          <>
            <Path d="M18 20V10" {...commonProps} />
            <Path d="M12 20V4" {...commonProps} />
            <Path d="M6 20v-6" {...commonProps} />
          </>
        );

      case 'share':
        return (
          <>
            <Path d="M4 12v6a2 2 0 002 2h12a2 2 0 002-2v-6" {...commonProps} />
            <Path d="M16 6l-4-4-4 4" {...commonProps} />
            <Path d="M12 2v13" {...commonProps} />
          </>
        );

      case 'settings':
        return (
          <>
            <Circle cx="12" cy="12" r="3" {...commonProps} />
            <Path
              d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"
              {...commonProps}
            />
          </>
        );

      case 'clock':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...commonProps} />
            <Path d="M12 7v5l3 2" {...commonProps} />
          </>
        );

      case 'bolt':
        return (
          <Path
            d="M13 2L4.5 13.5h7L10.5 22 20 10.5h-7L13 2z"
            {...commonProps}
          />
        );

      case 'flame':
        return (
          <Path
            d="M8.5 14.5A2.5 2.5 0 0011 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4.1 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 11-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 002.5 2.5z"
            {...commonProps}
          />
        );

      case 'trophy':
        return (
          <>
            <Path d="M6 9H4a2 2 0 01-2-2V5a2 2 0 012-2h2" {...commonProps} />
            <Path d="M18 9h2a2 2 0 002-2V5a2 2 0 00-2-2h-2" {...commonProps} />
            <Path d="M6 3h12v7a6 6 0 01-12 0V3z" {...commonProps} />
            <Path d="M9 21h6" {...commonProps} />
            <Path d="M12 16v5" {...commonProps} />
          </>
        );

      case 'phone':
        return (
          <>
            <Rect x="5" y="2" width="14" height="20" rx="3" {...commonProps} />
            <Line x1="12" y1="18" x2="12.01" y2="18" {...commonProps} strokeWidth={strokeWidth + 1} />
          </>
        );

      case 'instagram':
        return (
          <>
            <Rect x="2" y="2" width="20" height="20" rx="5.5" {...commonProps} />
            <Circle cx="12" cy="12" r="4.5" {...commonProps} />
            <Circle cx="17.5" cy="6.5" r="1" fill={color} stroke="none" />
          </>
        );

      case 'facebook':
        return (
          <>
            <Circle cx="9" cy="7" r="3.5" {...commonProps} />
            <Path d="M2.5 19a6.5 6.5 0 0113 0" {...commonProps} />
            <Path d="M16 11a3 3 0 000-6" {...commonProps} />
            <Path d="M18.5 18a5 5 0 00-3.5-4" {...commonProps} />
          </>
        );

      case 'youtube':
        return (
          <>
            <Rect x="2" y="4" width="20" height="16" rx="4.5" {...commonProps} />
            <Path
              d="M10 8.5l5.5 3.5-5.5 3.5V8.5z"
              fill={color}
              stroke={color}
              strokeWidth={1}
              strokeLinejoin="round"
            />
          </>
        );

      case 'chevronRight':
        return <Path d="M9 18l6-6-6-6" {...commonProps} />;

      case 'chevronDown':
        return <Path d="M6 9l6 6 6-6" {...commonProps} />;

      case 'heart':
        return (
          <Path
            d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"
            stroke={color}
            strokeWidth={strokeWidth}
            fill={color}
          />
        );

      case 'lock':
        return (
          <>
            <Rect x="3" y="11" width="18" height="11" rx="2.5" {...commonProps} />
            <Path d="M7 11V7a5 5 0 0110 0v4" {...commonProps} />
            <Circle cx="12" cy="16.5" r="1.2" fill={color} stroke="none" />
          </>
        );

      case 'image':
        return (
          <>
            <Rect x="3" y="3" width="18" height="18" rx="3" {...commonProps} />
            <Circle cx="8.5" cy="8.5" r="1.5" {...commonProps} />
            <Path d="M21 15l-5-5L5 21" {...commonProps} />
          </>
        );

      case 'message':
        return (
          <Path
            d="M21 11.5a8.4 8.4 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.4 8.4 0 01-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.4 8.4 0 013.8-.9h.5a8.5 8.5 0 018 8.5z"
            {...commonProps}
          />
        );

      case 'arrowRight':
        return (
          <>
            <Line x1="5" y1="12" x2="19" y2="12" {...commonProps} />
            <Path d="M12 5l7 7-7 7" {...commonProps} />
          </>
        );

      case 'check':
        return <Path d="M20 6L9 17l-5-5" {...commonProps} />;

      default:
        return null;
    }
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={style}>
      {renderPath()}
    </Svg>
  );
};
