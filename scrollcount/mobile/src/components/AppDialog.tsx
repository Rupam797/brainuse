import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
} from 'react-native';
import { create } from 'zustand';
import { useTheme } from '../theme/theme';
import { Icon, type IconName } from './Icon';

export type DialogTone = 'default' | 'destructive' | 'success' | 'warning';

export interface DialogButton {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void | Promise<void>;
}

export interface DialogOptions {
  title: string;
  message?: string;
  icon?: IconName;
  tone?: DialogTone;
  buttons?: DialogButton[];
}

interface DialogState {
  visible: boolean;
  options: DialogOptions | null;
  show: (options: DialogOptions) => void;
  hide: () => void;
}

export const useDialogStore = create<DialogState>((set) => ({
  visible: false,
  options: null,
  show: (options) => set({ visible: true, options }),
  hide: () => set({ visible: false }),
}));

export const showDialog = (options: DialogOptions) => {
  useDialogStore.getState().show(options);
};

export const AppDialogHost: React.FC = () => {
  const { visible, options, hide } = useDialogStore();
  const { isDark, colors } = useTheme();

  if (!options) return null;

  const tone: DialogTone = options.tone || 'default';
  const buttons: DialogButton[] =
    options.buttons && options.buttons.length > 0
      ? options.buttons
      : [{ text: 'OK', style: 'default' }];

  const defaultIcon: IconName =
    tone === 'destructive'
      ? 'warning'
      : tone === 'success'
      ? 'check'
      : tone === 'warning'
      ? 'info'
      : 'info';

  const iconName = options.icon || defaultIcon;

  const accentColor =
    tone === 'destructive'
      ? '#EF4444'
      : tone === 'success'
      ? '#4ADE80'
      : tone === 'warning'
      ? '#F59E0B'
      : '#FA8572';

  const iconBg =
    tone === 'destructive'
      ? 'rgba(239, 68, 68, 0.14)'
      : tone === 'success'
      ? 'rgba(74, 222, 128, 0.14)'
      : tone === 'warning'
      ? 'rgba(245, 158, 11, 0.14)'
      : 'rgba(250, 133, 114, 0.15)';

  const cardBg = isDark ? '#141414' : '#FFFFFF';
  const cardBorder = isDark ? '#262626' : '#F0ECE4';
  const cancelBg = isDark ? '#202020' : '#F3F4F6';

  const handlePress = (btn: DialogButton) => {
    hide();
    if (btn.onPress) {
      setTimeout(() => {
        btn.onPress?.();
      }, 50);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={hide}
    >
      <Pressable
        style={[styles.overlay, { backgroundColor: colors.overlay }]}
        onPress={hide}
      >
        <Pressable
          style={[
            styles.card,
            { backgroundColor: cardBg, borderColor: cardBorder },
          ]}
          onPress={() => {}}
        >
          <View style={[styles.iconBadge, { backgroundColor: iconBg }]}>
            <Icon name={iconName} size={22} color={accentColor} strokeWidth={2.2} />
          </View>

          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {options.title}
          </Text>

          {!!options.message && (
            <Text style={[styles.message, { color: colors.textSecondary }]}>
              {options.message}
            </Text>
          )}

          <View
            style={[
              styles.actionsRow,
              buttons.length > 2 && styles.actionsColumn,
            ]}
          >
            {buttons.map((btn, idx) => {
              const isCancel = btn.style === 'cancel';
              const isDestructive = btn.style === 'destructive';
              const btnBg = isCancel
                ? cancelBg
                : isDestructive
                ? '#EF4444'
                : '#FA8572';
              const btnTextColor = isCancel
                ? colors.textSecondary
                : isDestructive
                ? '#FFFFFF'
                : '#000000';

              return (
                <TouchableOpacity
                  key={`${btn.text}-${idx}`}
                  style={[
                    styles.actionBtn,
                    buttons.length <= 2 ? { flex: 1 } : { width: '100%' },
                    { backgroundColor: btnBg },
                  ]}
                  onPress={() => handlePress(btn)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.actionBtnText, { color: btnTextColor }]}>
                    {btn.text}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 24,
    borderWidth: 1,
    padding: 22,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 12,
  },
  iconBadge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 6,
  },
  message: {
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 20,
  },
  actionsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
  },
  actionsColumn: {
    flexDirection: 'column',
  },
  actionBtn: {
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '800',
  },
});
