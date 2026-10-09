import React from 'react';
import Svg, {
  Path,
  Circle,
  Rect,
  Line,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from 'react-native-svg';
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
  | 'instagramFavicon'
  | 'facebook'
  | 'facebookFavicon'
  | 'youtube'
  | 'youtubeFavicon'
  | 'chevronRight'
  | 'chevronDown'
  | 'heart'
  | 'lock'
  | 'image'
  | 'message'
  | 'arrowRight'
  | 'swords'
  | 'brain'
  | 'mascotFavicon'
  | 'brandEmblem'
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

      case 'chart':
        return (
          <>
            <Rect x="4.5" y="11" width="3.2" height="9" rx="1.6" fill={color} stroke="none" />
            <Rect x="10.4" y="5" width="3.2" height="15" rx="1.6" fill={color} stroke="none" />
            <Rect x="16.3" y="9" width="3.2" height="11" rx="1.6" fill={color} stroke="none" />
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

      case 'instagramFavicon':
        return (
          <>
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

      case 'facebookFavicon':
        return (
          <>
            <Circle cx="12" cy="12" r="11" fill="#1877F2" />
            <Path
              d="M13.5 21V13.5H16L16.4 10.5H13.5V8.6C13.5 7.8 13.8 7.2 15 7.2H16.5V4.6C16.2 4.6 15.2 4.5 14 4.5C11.5 4.5 9.8 6 9.8 8.8V10.5H7.5V13.5H9.8V21H13.5Z"
              fill="#FFFFFF"
            />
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

      case 'youtubeFavicon':
        return (
          <>
            <Rect x="1" y="3.5" width="22" height="17" rx="5" fill="#FF0000" />
            <Path d="M9.5 8L16 12L9.5 16Z" fill="#FFFFFF" />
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
            fill={color}
            stroke="none"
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

      case 'swords':
        return (
          <>
            <Line x1="14.5" y1="4.5" x2="4" y2="15" {...commonProps} />
            <Path d="M2.5 16.5l2 2 3-3-2-2-3 3z" {...commonProps} />
            <Line x1="9.5" y1="4.5" x2="20" y2="15" {...commonProps} />
            <Path d="M21.5 16.5l-2 2-3-3 2-2 3 3z" {...commonProps} />
            <Line x1="12" y1="7" x2="15" y2="10" {...commonProps} />
            <Line x1="12" y1="7" x2="9" y2="10" {...commonProps} />
          </>
        );

      case 'brain':
      case 'mascotFavicon':
        return (
          <>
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
          </>
        );

      case 'brandEmblem':
        return (
          <>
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
          </>
        );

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
