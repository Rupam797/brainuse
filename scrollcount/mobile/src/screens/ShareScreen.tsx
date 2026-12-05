import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  TextInput,
  Modal,
  Dimensions,
  Platform,
  StatusBar,
  Share,
} from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { useStatsStore } from '../store/useStatsStore';
import { useAuthStore } from '../store/useAuthStore';
import {
  useLeaderboardStore,
  type LeaderboardFriend,
} from '../store/useLeaderboardStore';
import { useTheme } from '../theme/theme';
import { Icon } from '../components/Icon';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ── SVG Icons ────────────────────────────────────────────────────────

const UserPlusSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 15,
  color = '#FFFFFF',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke={color} strokeWidth={2} strokeLinecap="round" />
    <Circle cx={8.5} cy={7} r={4} stroke={color} strokeWidth={2} />
    <Path d="M20 8v6M23 11h-6" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

const WhatsAppSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 22,
  color = '#FFFFFF',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CopySvg: React.FC<{ size?: number; color?: string }> = ({
  size = 16,
  color = '#FFFFFF',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="9" y="9" width="13" height="13" rx="2" stroke={color} strokeWidth={2} />
    <Path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke={color} strokeWidth={2} />
  </Svg>
);

const TrophySvg: React.FC<{ size?: number; color?: string }> = ({
  size = 18,
  color = '#FA8572',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M4 22h16M12 15v7M6 4h12v7a6 6 0 0 1-12 0V4z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const CrownCrownSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 22,
  color = '#F59E0B',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M5 18h14a1 1 0 0 0 1-1l1-10-4.5 3L12 4 7.5 10 3 7l1 10a1 1 0 0 0 1 1z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const LaurelWreathSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 28,
  color = '#F59E0B',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M7 6c0 3 1.5 6 5 8M17 6c0 3-1.5 6-5 8M12 17v3"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
    />
    <Circle cx="6" cy="7" r="1.5" fill={color} />
    <Circle cx="8" cy="11" r="1.5" fill={color} />
    <Circle cx="18" cy="7" r="1.5" fill={color} />
    <Circle cx="16" cy="11" r="1.5" fill={color} />
  </Svg>
);

const ChevronDownSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 12,
  color = '#8E8E93',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M6 9l6 6 6-6" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const LinkIconSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 18,
  color = '#FA8572',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const UsersIconSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 18,
  color = '#FA8572',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    <Circle cx="9" cy="7" r="4" stroke={color} strokeWidth={2} />
    <Path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M16 3.13a4 4 0 0 1 0 7.75" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const ChartBarIconSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 18,
  color = '#FA8572',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M4 20h16" stroke={color} strokeWidth={2} strokeLinecap="round" />
    <Path d="M7 16v-4M12 16V8M17 16v-7" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
  </Svg>
);

export const ShareScreen: React.FC = () => {
  const { isDark, colors } = useTheme();
  const { todayStats } = useStatsStore();
  const { user } = useAuthStore();
  const {
    friends,
    inviteCode,
    loadLeaderboard,
    addFriend,
    updateMyStats,
    shareViaWhatsApp,
  } = useLeaderboardStore();

  const [showAddModal, setShowAddModal] = useState(false);
  const [newFriendName, setNewFriendName] = useState('');

  const bgColor = colors.bgSolid;
  const textColor = colors.textPrimary;
  const subTextColor = colors.textSecondary;
  const cardBg = isDark ? '#101010' : '#FFFFFF';
  const cardBorder = isDark ? '#1C1C1C' : '#F0ECE4';
  const pillBg = isDark ? '#161616' : '#FFFFFF';
  const pillBorder = isDark ? '#262626' : '#E8E5DF';
  const avatarBg = isDark ? '#161616' : '#FFFFFF';
  const stepIconBg = isDark ? '#181818' : '#FAF8F5';
  const stepIconBorder = isDark ? '#242424' : '#E8E5DF';

  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  useEffect(() => {
    updateMyStats(todayStats.total.reels, todayStats.total.seconds, 0);
  }, [todayStats.total.reels, todayStats.total.seconds, updateMyStats]);

  const handleCopyCode = useCallback(async () => {
    try {
      await Share.share({
        message: `Join my Battle leaderboard on Brainuse with code: ${inviteCode}`,
      });
    } catch {
      Alert.alert('Invite Code', `Your invite code is: ${inviteCode}`);
    }
  }, [inviteCode]);

  const handleAddFriend = useCallback(() => {
    const trimmed = newFriendName.trim();
    if (!trimmed) {
      Alert.alert('Enter Name', "Please enter your friend's name.");
      return;
    }
    addFriend(trimmed);
    setNewFriendName('');
    setShowAddModal(false);
  }, [newFriendName, addFriend]);

  // Ensure default mock / active leaderboard items matching the reference
  const myTotal = todayStats.total.reels;

  const displayFriends = [
    {
      id: '1',
      name: 'Rohan Sharma',
      initial: 'R',
      rank: 1,
      reels: 84,
      isYou: false,
    },
    {
      id: '2',
      name: 'Priya Patel',
      initial: 'P',
      rank: 2,
      reels: 42,
      isYou: false,
    },
    {
      id: '3',
      name: user?.name || 'You',
      initial: user?.name ? user.name.charAt(0).toUpperCase() : 'Y',
      rank: 3,
      reels: myTotal,
      isYou: true,
    },
  ];

  return (
    <View style={[styles.root, { backgroundColor: bgColor }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={bgColor}
        translucent={Platform.OS === 'android'}
      />
      <SafeAreaView style={[styles.safeArea, { backgroundColor: bgColor }]}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

          {/* ── Top Header ────────────────────────────────────── */}
          <View style={styles.header}>
            <View style={styles.headerRow}>
              <View style={styles.headerLeft}>
                <View style={styles.headerIconSquare}>
                  <Icon name="swords" size={18} color="#FA8572" strokeWidth={2} />
                </View>
                <Text style={[styles.headerTitle, { color: textColor }]}>Battle</Text>
              </View>

              <TouchableOpacity
                style={[styles.addBtn, { backgroundColor: pillBg, borderColor: pillBorder }]}
                onPress={() => setShowAddModal(true)}
                activeOpacity={0.8}
              >
                <UserPlusSvg size={14} color={textColor} />
                <Text style={[styles.addBtnText, { color: textColor }]}>Add</Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.headerSubtitle, { color: subTextColor }]}>
              See who's the biggest reel addict
            </Text>
          </View>

          {/* ── WhatsApp Invite Card (Clean Green, NO GLOW) ───── */}
          <View
            style={[
              styles.inviteCard,
              !isDark && { backgroundColor: '#ECFDF5', borderColor: '#86EFAC' },
            ]}
          >
            <TouchableOpacity
              style={styles.whatsAppIconBox}
              onPress={shareViaWhatsApp}
              activeOpacity={0.8}
            >
              <WhatsAppSvg size={22} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={styles.inviteTextBox}>
              <Text style={[styles.inviteHeading, !isDark && { color: '#065F46' }]}>
                Invite Friends via WhatsApp
              </Text>
              <View style={styles.inviteCodeRow}>
                <Text style={[styles.inviteCodeLabel, !isDark && { color: '#047857' }]}>
                  Share your code:{' '}
                </Text>
                <View style={[styles.codeBadge, !isDark && { backgroundColor: '#D1FAE5' }]}>
                  <Text style={[styles.codeBadgeText, !isDark && { color: '#047857' }]}>
                    {inviteCode}
                  </Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.copyBtn,
                !isDark && { backgroundColor: 'rgba(4, 120, 87, 0.12)' },
              ]}
              onPress={handleCopyCode}
              activeOpacity={0.7}
            >
              <CopySvg size={16} color={isDark ? '#FFFFFF' : '#065F46'} />
            </TouchableOpacity>
          </View>

          {/* ── Leaderboard Section Header ────────────────────── */}
          <View style={styles.leaderboardHeader}>
            <View style={styles.leaderboardTitleGroup}>
              <TrophySvg size={18} color="#FA8572" />
              <Text style={[styles.leaderboardTitle, { color: textColor }]}>Leaderboard</Text>
            </View>

            <TouchableOpacity
              style={[styles.timeDropdown, { backgroundColor: pillBg, borderColor: pillBorder }]}
              activeOpacity={0.8}
            >
              <Text style={[styles.timeDropdownText, { color: subTextColor }]}>This Week</Text>
              <ChevronDownSvg size={11} color={subTextColor} />
            </TouchableOpacity>
          </View>

          {/* ── Podium Top 3 Visual (No Glowing Effects) ───────── */}
          <View style={styles.podiumContainer}>
            {/* 2nd Place (Priya Patel) */}
            <View style={[styles.podiumColumn, styles.podiumCol2]}>
              <View style={styles.avatarWrap}>
                <View style={[styles.avatarCircle, styles.avatarCircle2, { backgroundColor: avatarBg }]}>
                  <Text style={[styles.avatarLetter, { color: textColor }]}>P</Text>
                </View>
                <View style={[styles.rankBadge, styles.rankBadge2]}>
                  <Text style={styles.rankBadgeText}>2</Text>
                </View>
              </View>
              <Text style={[styles.podiumName, { color: textColor }]} numberOfLines={1}>Priya Patel</Text>
              <Text style={[styles.podiumScore, { color: textColor }]}>42</Text>
              <Text style={[styles.podiumScoreUnit, { color: subTextColor }]}>reels</Text>

              {/* Pedestal Block 2 */}
              <View
                style={[
                  styles.podiumBlock,
                  styles.podiumBlock2,
                  !isDark && { backgroundColor: '#F3F4F6', borderColor: '#D1D5DB' },
                ]}
              >
                <LaurelWreathSvg size={24} color={isDark ? '#8A92A6' : '#6B7280'} />
              </View>
            </View>

            {/* 1st Place (Rohan Sharma) */}
            <View style={[styles.podiumColumn, styles.podiumCol1]}>
              <CrownCrownSvg size={24} color="#F59E0B" />
              <View style={styles.avatarWrap}>
                <View style={[styles.avatarCircle, styles.avatarCircle1, { backgroundColor: avatarBg }]}>
                  <Text style={[styles.avatarLetter, { color: textColor }]}>R</Text>
                </View>
                <View style={[styles.rankBadge, styles.rankBadge1]}>
                  <Text style={styles.rankBadgeText}>1</Text>
                </View>
              </View>
              <Text style={[styles.podiumName, { color: textColor }]} numberOfLines={1}>Rohan Sharma</Text>
              <Text style={[styles.podiumScore, { color: '#F59E0B' }]}>84</Text>
              <Text style={[styles.podiumScoreUnit, { color: subTextColor }]}>reels</Text>

              {/* Pedestal Block 1 */}
              <View
                style={[
                  styles.podiumBlock,
                  styles.podiumBlock1,
                  !isDark && { backgroundColor: '#FEF3C7', borderColor: '#F59E0B' },
                ]}
              >
                <LaurelWreathSvg size={28} color={isDark ? '#F59E0B' : '#D97706'} />
              </View>
            </View>

            {/* 3rd Place (You) */}
            <View style={[styles.podiumColumn, styles.podiumCol3]}>
              <View style={styles.avatarWrap}>
                <View style={[styles.avatarCircle, styles.avatarCircle3]}>
                  <Text style={[styles.avatarLetter, { color: '#FFFFFF' }]}>Y</Text>
                </View>
                <View style={[styles.rankBadge, styles.rankBadge3]}>
                  <Text style={styles.rankBadgeText}>3</Text>
                </View>
              </View>
              <Text style={[styles.podiumName, { color: textColor }]} numberOfLines={1}>You</Text>
              <Text style={[styles.podiumScore, { color: textColor }]}>{myTotal}</Text>
              <Text style={[styles.podiumScoreUnit, { color: subTextColor }]}>reels</Text>

              {/* Pedestal Block 3 */}
              <View
                style={[
                  styles.podiumBlock,
                  styles.podiumBlock3,
                  !isDark && { backgroundColor: '#FEECE8', borderColor: '#F4A293' },
                ]}
              >
                <LaurelWreathSvg size={24} color="#C47A5A" />
              </View>
            </View>
          </View>

          {/* ── How Battle Works Card ─────────────────────────── */}
          <View style={[styles.howCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <Text style={[styles.howTitle, { color: textColor }]}>How Battle Works</Text>

            {/* Step 1 */}
            <View style={styles.howStepRow}>
              <View style={[styles.howIconBox, { backgroundColor: stepIconBg, borderColor: stepIconBorder }]}>
                <LinkIconSvg size={16} color="#FA8572" />
              </View>
              <Text style={[styles.howStepText, { color: isDark ? '#D1D5DB' : '#4B5563' }]}>
                Invite friends via WhatsApp using your unique link
              </Text>
            </View>

            {/* Step 2 */}
            <View style={styles.howStepRow}>
              <View style={[styles.howIconBox, { backgroundColor: stepIconBg, borderColor: stepIconBorder }]}>
                <UsersIconSvg size={16} color="#FA8572" />
              </View>
              <Text style={[styles.howStepText, { color: isDark ? '#D1D5DB' : '#4B5563' }]}>
                Friends join with your invite code automatically
              </Text>
            </View>

            {/* Step 3 */}
            <View style={styles.howStepRow}>
              <View style={[styles.howIconBox, { backgroundColor: stepIconBg, borderColor: stepIconBorder }]}>
                <ChartBarIconSvg size={16} color="#FA8572" />
              </View>
              <Text style={[styles.howStepText, { color: isDark ? '#D1D5DB' : '#4B5563' }]}>
                Everyone's reel count syncs to the leaderboard
              </Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* ── Add Friend Modal ─────────────────────────────────── */}
      <Modal
        visible={showAddModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <View style={[styles.modalCard, { backgroundColor: pillBg, borderColor: pillBorder }]}>
            <Text style={[styles.modalTitle, { color: textColor }]}>Add Friend</Text>
            <Text style={[styles.modalSubtitle, { color: subTextColor }]}>
              Enter friend's name to add them to the leaderboard
            </Text>

            <TextInput
              style={[
                styles.modalInput,
                {
                  backgroundColor: isDark ? '#101010' : '#FAF8F5',
                  borderColor: pillBorder,
                  color: textColor,
                },
              ]}
              placeholder="Friend's name..."
              placeholderTextColor={isDark ? '#666666' : '#9CA3AF'}
              value={newFriendName}
              onChangeText={setNewFriendName}
              autoFocus
              onSubmitEditing={handleAddFriend}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalCancelBtn, { backgroundColor: isDark ? '#202020' : '#F3F4F6' }]}
                onPress={() => {
                  setNewFriendName('');
                  setShowAddModal(false);
                }}
              >
                <Text style={[styles.modalCancelText, { color: subTextColor }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalAddBtn}
                onPress={handleAddFriend}
              >
                <Text style={styles.modalAddText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// ── Stylesheet (No Glowing Shadows / AMOLED Pure Black) ───────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ? StatusBar.currentHeight + 10 : 36) : 12,
    paddingBottom: 40,
  },

  // ── Header ──
  header: {
    marginBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconSquare: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(250, 133, 114, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '400',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161616',
    borderWidth: 1,
    borderColor: '#262626',
    borderRadius: 20,
    paddingVertical: 7,
    paddingHorizontal: 16,
    gap: 6,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },

  // ── WhatsApp Card (Clean dark green, no glow) ──
  inviteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D2B1A',
    borderRadius: 18,
    borderWidth: 1.2,
    borderColor: '#1D7845',
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 24,
  },
  whatsAppIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1E7E34',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  inviteTextBox: {
    flex: 1,
  },
  inviteHeading: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
    marginBottom: 4,
  },
  inviteCodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inviteCodeLabel: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 12,
    fontWeight: '400',
  },
  codeBadge: {
    backgroundColor: '#144626',
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  codeBadgeText: {
    color: '#4ADE80',
    fontSize: 12,
    fontWeight: '800',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    letterSpacing: 0.8,
  },
  copyBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },

  // ── Leaderboard Header ──
  leaderboardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  leaderboardTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  leaderboardTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  timeDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161616',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#262626',
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 6,
  },
  timeDropdownText: {
    color: '#8E8E93',
    fontSize: 12.5,
    fontWeight: '500',
  },

  // ── Podium (Top 3) ──
  podiumContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginBottom: 26,
    gap: 10,
  },
  podiumColumn: {
    flex: 1,
    alignItems: 'center',
  },
  podiumCol1: {
    marginBottom: 0,
  },
  podiumCol2: {
    marginBottom: 0,
  },
  podiumCol3: {
    marginBottom: 0,
  },
  avatarWrap: {
    position: 'relative',
    marginVertical: 6,
  },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#161616',
    borderWidth: 2,
    borderColor: '#333333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarCircle1: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderColor: '#F59E0B',
    borderWidth: 2.5,
  },
  avatarCircle2: {
    borderColor: '#9E9E9E',
  },
  avatarCircle3: {
    backgroundColor: '#E75A67',
    borderColor: '#E75A67',
  },
  avatarLetter: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  rankBadge: {
    position: 'absolute',
    bottom: -4,
    alignSelf: 'center',
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  rankBadge1: {
    backgroundColor: '#F59E0B',
    borderColor: '#F59E0B',
  },
  rankBadge2: {
    backgroundColor: '#71717A',
    borderColor: '#71717A',
  },
  rankBadge3: {
    backgroundColor: '#E7705B',
    borderColor: '#E7705B',
  },
  rankBadgeText: {
    color: '#000000',
    fontSize: 10.5,
    fontWeight: '900',
  },
  podiumName: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 6,
    marginBottom: 2,
    textAlign: 'center',
  },
  podiumScore: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  podiumScoreUnit: {
    color: '#8E8E93',
    fontSize: 11,
    fontWeight: '400',
    marginBottom: 8,
  },
  podiumBlock: {
    width: '100%',
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderBottomWidth: 0,
  },
  podiumBlock1: {
    height: 72,
    backgroundColor: '#443213',
    borderColor: '#8A6224',
  },
  podiumBlock2: {
    height: 52,
    backgroundColor: '#27272A',
    borderColor: '#3F3F46',
  },
  podiumBlock3: {
    height: 44,
    backgroundColor: '#3E241E',
    borderColor: '#69382E',
  },

  // ── How Battle Works Card ──
  howCard: {
    backgroundColor: '#101010',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1C1C1C',
    padding: 18,
    marginBottom: 20,
  },
  howTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 14,
  },
  howStepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 12,
  },
  howIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#181818',
    borderWidth: 1,
    borderColor: '#242424',
    justifyContent: 'center',
    alignItems: 'center',
  },
  howStepText: {
    color: '#D1D5DB',
    fontSize: 13,
    fontWeight: '400',
    flex: 1,
    lineHeight: 18,
  },

  // ── Modal ──
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#161616',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#262626',
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 4,
  },
  modalSubtitle: {
    color: '#8E8E93',
    fontSize: 12.5,
    marginBottom: 14,
  },
  modalInput: {
    backgroundColor: '#101010',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#262626',
    color: '#FFFFFF',
    paddingHorizontal: 14,
    height: 48,
    fontSize: 14,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  modalCancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#202020',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCancelText: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '600',
  },
  modalAddBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FA8572',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalAddText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '800',
  },
});
