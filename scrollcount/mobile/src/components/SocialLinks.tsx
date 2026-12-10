import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  StyleSheet,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { Icon, type IconName } from './Icon';
import { SOCIAL_BRAND_COLORS } from '../lib/iconRegistry';
import { useTheme } from '../theme/theme';
import { showDialog } from './AppDialog';

export interface SocialLinkItem {
  name: IconName;
  href: string;
  label?: string;
  color?: string;
}

export interface SocialLinksProps {
  links: SocialLinkItem[];
  size?: number;
  color?: string;
  useBrandColors?: boolean;
  showLabels?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  itemStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  variant?: 'pills' | 'icons' | 'cards';
}

export const SocialLinks: React.FC<SocialLinksProps> = ({
  links,
  size = 22,
  color = '#FFFFFF',
  useBrandColors = true,
  showLabels = false,
  containerStyle,
  itemStyle,
  labelStyle,
  variant = 'pills',
}) => {
  const { colors: themeColors } = useTheme();
  const handlePress = async (item: SocialLinkItem) => {
    try {
      const supported = await Linking.canOpenURL(item.href);
      if (supported) {
        await Linking.openURL(item.href);
      } else {
        showDialog({
          title: 'Unable to open URL',
          message: `Cannot open this link: ${item.href}`,
          icon: 'warning',
          tone: 'warning',
        });
      }
    } catch {
      showDialog({
        title: 'Error',
        message: 'An error occurred while opening the link.',
        icon: 'warning',
        tone: 'destructive',
      });
    }
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {links.map((item, index) => {
        const brandColor =
          item.color ||
          (useBrandColors && SOCIAL_BRAND_COLORS[item.name]) ||
          color;

        const displayName =
          item.label ||
          item.name.charAt(0).toUpperCase() + item.name.slice(1);

        if (variant === 'cards') {
          return (
            <TouchableOpacity
              key={`${item.name}-${index}`}
              style={[
                styles.cardItem,
                { backgroundColor: themeColors.card, borderWidth: 1, borderColor: themeColors.borderCard },
                itemStyle,
              ]}
              onPress={() => handlePress(item)}
              activeOpacity={0.7}
              accessibilityRole="link"
              accessibilityLabel={displayName}
              accessibilityHint={`Opens ${displayName} link in browser`}
            >
              <View
                style={[
                  styles.cardIconBadge,
                  { backgroundColor: brandColor + '1E' },
                ]}
              >
                <Icon name={item.name} size={size} color={brandColor} />
              </View>
              <Text style={[styles.cardLabel, { color: themeColors.textSecondary }, labelStyle]} numberOfLines={1}>
                {displayName}
              </Text>
            </TouchableOpacity>
          );
        }

        if (variant === 'icons') {
          return (
            <TouchableOpacity
              key={`${item.name}-${index}`}
              style={[
                styles.iconOnlyItem,
                { backgroundColor: brandColor + '18' },
                itemStyle,
              ]}
              onPress={() => handlePress(item)}
              activeOpacity={0.7}
              accessibilityRole="link"
              accessibilityLabel={displayName}
              accessibilityHint={`Opens ${displayName} link in browser`}
            >
              <Icon name={item.name} size={size} color={brandColor} />
            </TouchableOpacity>
          );
        }

        // Default 'pills' variant
        return (
          <TouchableOpacity
            key={`${item.name}-${index}`}
            style={[
              styles.pillItem,
              { borderColor: brandColor + '30', backgroundColor: brandColor + '14' },
              itemStyle,
            ]}
            onPress={() => handlePress(item)}
            activeOpacity={0.7}
            accessibilityRole="link"
            accessibilityLabel={displayName}
            accessibilityHint={`Opens ${displayName} link in browser`}
          >
            <Icon name={item.name} size={size} color={brandColor} />
            {showLabels && (
              <Text
                style={[styles.pillLabel, { color: brandColor }, labelStyle]}
              >
                {displayName}
              </Text>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
  },
  pillItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    gap: 8,
  },
  pillLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  iconOnlyItem: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardItem: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#1E293B',
    minWidth: 70,
    gap: 6,
  },
  cardIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#94A3B8',
  },
});
