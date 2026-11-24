import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Animated,
  TextInput,
  Modal,
  FlatList,
  Dimensions,
} from 'react-native';
import { useStatsStore } from '../store/useStatsStore';
import { useAuthStore } from '../store/useAuthStore';
import {
  useLeaderboardStore,
  type LeaderboardFriend,
} from '../store/useLeaderboardStore';
import { AppBackground } from '../components/AppBackground';
import {
  colors,
  spacing,
  borderRadius,
  fontSize,
  fontWeight,
  useTheme,
} from '../theme/theme';
import { Icon, type IconName } from '../components/Icon';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ──────────────────────────────────────────────
// Helper: format seconds into readable time
// ──────────────────────────────────────────────
const formatTime = (totalSec: number): string => {
  if (totalSec < 60) return `${totalSec}s`;
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

// ──────────────────────────────────────────────
// Helper: reel addiction level badge
// ──────────────────────────────────────────────
const getAddictionBadge = (
  reels: number,
): { label: string; color: string; icon: IconName } => {
  if (reels >= 100)
    return { label: 'Scroll Zombie', color: '#EF4444', icon: 'bolt' };
  if (reels >= 60)
    return { label: 'Reel Addict', color: '#F59E0B', icon: 'flame' };
  if (reels >= 30)
    return { label: 'Heavy Scroller', color: '#FF7A45', icon: 'phone' };
  if (reels >= 10)
    return { label: 'Casual Viewer', color: '#10B981', icon: 'eye' };
  return { label: 'Digital Monk', color: '#6366F1', icon: 'star' };
};

// ──────────────────────────────────────────────
// Rank Medal component
// ──────────────────────────────────────────────
const RankMedal: React.FC<{ rank: number }> = ({ rank }) => {
  const medalColors: Record<number, string> = {
    1: '#FFD700',
    2: '#C0C0C0',
    3: '#CD7F32',
  };

  if (rank === 1) {
    return (
      <View
        style={[
          rankStyles.medalContainer,
          { backgroundColor: medalColors[1] + '22' },
        ]}
      >
        <Icon name="crown" size={17} color={medalColors[1]} />
      </View>
    );
  }

  if (rank === 2 || rank === 3) {
    return (
      <View
        style={[
          rankStyles.medalContainer,
          { backgroundColor: medalColors[rank] + '22' },
        ]}
      >
        <Icon name="medal" size={16} color={medalColors[rank]} />
      </View>
    );
  }

  return (
    <View style={rankStyles.rankContainer}>
      <Text style={rankStyles.rankText}>#{rank}</Text>
    </View>
  );
};

const rankStyles = StyleSheet.create({
  medalContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  rankText: {
    fontSize: 13,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.5)',
  },
});

// ──────────────────────────────────────────────
// Leaderboard Row component
// ──────────────────────────────────────────────
const LeaderboardRow: React.FC<{
  friend: LeaderboardFriend;
  rank: number;
  onRemove: (id: string) => void;
  isDark: boolean;
  themeColors: any;
}> = ({ friend, rank, onRemove, isDark, themeColors }) => {
  const slideAnim = useRef(new Animated.Value(50)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const badge = getAddictionBadge(friend.totalReels);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        delay: rank * 80,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 400,
        delay: rank * 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, [rank, slideAnim, opacityAnim]);

  const avatarBg = friend.isYou
    ? isDark
      ? '#F43F6F'
      : '#F43F6F'
    : isDark
    ? 'rgba(255, 255, 255, 0.12)'
    : 'rgba(0, 0, 0, 0.08)';

  return (
    <Animated.View
      style={[
        {
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.7}
        onLongPress={() => {
          if (!friend.isYou) {
            Alert.alert(
              'Remove Friend',
              `Remove ${friend.name} from your leaderboard?`,
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Remove',
                  style: 'destructive',
                  onPress: () => onRemove(friend.id),
                },
              ],
            );
          }
        }}
        style={[
          rowStyles.container,
          {
            backgroundColor: friend.isYou
              ? isDark
                ? 'rgba(244, 63, 111, 0.12)'
                : 'rgba(244, 63, 111, 0.08)'
              : themeColors.card,
            borderColor: friend.isYou
              ? isDark
                ? 'rgba(244, 63, 111, 0.3)'
                : 'rgba(244, 63, 111, 0.2)'
              : themeColors.borderCard,
          },
        ]}
      >
        {/* Rank Medal */}
        <RankMedal rank={rank} />

        {/* Avatar */}
        <View style={[rowStyles.avatar, { backgroundColor: avatarBg }]}>
          <Text
            style={[
              rowStyles.avatarText,
              { color: friend.isYou ? '#FFF' : themeColors.textPrimary },
            ]}
          >
            {friend.avatarInitial}
          </Text>
        </View>

        {/* Name & Badge */}
        <View style={rowStyles.info}>
          <Text
            style={[
              rowStyles.name,
              { color: themeColors.textPrimary },
              friend.isYou && rowStyles.nameYou,
            ]}
          >
            {friend.name}
            {friend.isYou && ' (You)'}
          </Text>
          <View style={rowStyles.badgeRow}>
            <Icon name={badge.icon} size={11} color={badge.color} style={{ marginRight: 4 }} />
            <Text style={[rowStyles.badgeLabel, { color: badge.color }]}>
              {badge.label}
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={rowStyles.stats}>
          <Text style={[rowStyles.reelCount, { color: themeColors.textPrimary }]}>
            {friend.totalReels}
          </Text>
          <Text style={[rowStyles.reelLabel, { color: themeColors.textSecondary }]}>
            reels
          </Text>
          <Text style={[rowStyles.timeLabel, { color: themeColors.textMuted }]}>
            {formatTime(friend.totalSeconds)}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const rowStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    marginBottom: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
  },
  nameYou: {
    fontWeight: '700',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 4,
  },
  badgeEmoji: {
    fontSize: 12,
  },
  badgeLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  stats: {
    alignItems: 'flex-end',
  },
  reelCount: {
    fontSize: 20,
    fontWeight: '800',
  },
  reelLabel: {
    fontSize: 10,
    fontWeight: '500',
    marginTop: -2,
  },
  timeLabel: {
    fontSize: 10,
    fontWeight: '400',
    marginTop: 2,
  },
});

// ──────────────────────────────────────────────
// MAIN: BattleScreen (Leaderboard)
// ──────────────────────────────────────────────
export const ShareScreen: React.FC = () => {
  const { isDark, colors: themeColors } = useTheme();
  const { todayStats } = useStatsStore();
  const { user } = useAuthStore();
  const {
    friends,
    inviteCode,
    isLoading,
    loadLeaderboard,
    addFriend,
    removeFriend,
    updateMyStats,
    shareViaWhatsApp,
  } = useLeaderboardStore();

  const [showAddModal, setShowAddModal] = useState(false);
  const [newFriendName, setNewFriendName] = useState('');
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Load leaderboard on mount
  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  // Sync user's own stats
  useEffect(() => {
    updateMyStats(todayStats.total.reels, todayStats.total.seconds, 0);
  }, [todayStats.total.reels, todayStats.total.seconds, updateMyStats]);

  // Pulse animation for invite button
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [pulseAnim]);

  // Sort friends by reels (descending) for ranking
  const sortedFriends = [...friends].sort(
    (a, b) => b.totalReels - a.totalReels,
  );

  const handleAddFriend = useCallback(() => {
    const trimmed = newFriendName.trim();
    if (!trimmed) {
      Alert.alert('Enter Name', 'Please enter your friend\'s name.');
      return;
    }
    addFriend(trimmed);
    setNewFriendName('');
    setShowAddModal(false);
  }, [newFriendName, addFriend]);

  const handleWhatsAppInvite = useCallback(() => {
    shareViaWhatsApp();
  }, [shareViaWhatsApp]);

  // Top 3 podium friends
  const podiumFriends = sortedFriends.slice(0, 3);
  const restFriends = sortedFriends.slice(3);

  return (
    <AppBackground>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {/* ── Header ─────────────────────────── */}
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Icon name="swords" size={22} color={themeColors.textPrimary} strokeWidth={2} style={{ marginRight: 8 }} />
                  <Text style={[styles.title, { color: themeColors.textPrimary }]}>
                    Battle
                  </Text>
                </View>
                <Text
                  style={[
                    styles.subtitle,
                    { color: themeColors.textSecondary },
                  ]}
                >
                  See who's the biggest reel addict
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.addBtn,
                  {
                    backgroundColor: isDark
                      ? 'rgba(255, 255, 255, 0.12)'
                      : '#F5F3EF',
                    borderColor: isDark
                      ? 'rgba(255, 255, 255, 0.18)'
                      : '#E8E5DF',
                    borderWidth: 1,
                  },
                ]}
                onPress={() => setShowAddModal(true)}
                activeOpacity={0.7}
              >
                <Icon name="user" size={16} color={themeColors.textPrimary} />
                <Text style={[styles.addBtnText, { color: themeColors.textPrimary }]}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ── WhatsApp Invite Card ────────────── */}
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity
              style={[
                styles.inviteCard,
                {
                  backgroundColor: '#25D366',
                },
              ]}
              onPress={handleWhatsAppInvite}
              activeOpacity={0.85}
            >
              <View style={styles.inviteContent}>
                <View style={styles.inviteIconWrap}>
                  <Icon name="whatsapp" size={28} color="#FFF" />
                </View>
                <View style={styles.inviteTextWrap}>
                  <Text style={styles.inviteTitle}>
                    Invite Friends via WhatsApp
                  </Text>
                  <Text style={styles.inviteSubtitle}>
                    Share your code: {inviteCode}
                  </Text>
                </View>
                <Icon name="share" size={18} color="rgba(255,255,255,0.7)" />
              </View>
            </TouchableOpacity>
          </Animated.View>

          {/* ── Podium (Top 3) ──────────────────── */}
          {podiumFriends.length >= 3 && (
            <View style={styles.podiumSection}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                <Icon name="trophy" size={17} color="#F59E0B" style={{ marginRight: 8 }} />
                <Text
                  style={[
                    styles.sectionTitle,
                    { color: themeColors.textPrimary, marginBottom: 0 },
                  ]}
                >
                  Leaderboard
                </Text>
              </View>

              <View style={styles.podiumRow}>
                {/* 2nd place */}
                <PodiumSpot
                  friend={podiumFriends[1]}
                  rank={2}
                  isDark={isDark}
                  themeColors={themeColors}
                />
                {/* 1st place */}
                <PodiumSpot
                  friend={podiumFriends[0]}
                  rank={1}
                  isDark={isDark}
                  themeColors={themeColors}
                />
                {/* 3rd place */}
                <PodiumSpot
                  friend={podiumFriends[2]}
                  rank={3}
                  isDark={isDark}
                  themeColors={themeColors}
                />
              </View>
            </View>
          )}

          {/* ── Full Leaderboard List ──────────── */}
          <View style={styles.listSection}>
            {podiumFriends.length < 3 && (
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                <Icon name="trophy" size={17} color="#F59E0B" style={{ marginRight: 8 }} />
                <Text
                  style={[
                    styles.sectionTitle,
                    { color: themeColors.textPrimary, marginBottom: 0 },
                  ]}
                >
                  Leaderboard
                </Text>
              </View>
            )}

            {sortedFriends.length === 0 ? (
              <View
                style={[
                  styles.emptyCard,
                  {
                    backgroundColor: themeColors.card,
                    borderColor: themeColors.borderCard,
                  },
                ]}
              >
                <Icon
                  name="user"
                  size={48}
                  color={themeColors.textMuted}
                />
                <Text
                  style={[
                    styles.emptyTitle,
                    { color: themeColors.textPrimary },
                  ]}
                >
                  No friends yet
                </Text>
                <Text
                  style={[
                    styles.emptySubtitle,
                    { color: themeColors.textSecondary },
                  ]}
                >
                  Invite friends via WhatsApp or add them manually to start the
                  battle!
                </Text>
              </View>
            ) : (
              (podiumFriends.length < 3 ? sortedFriends : sortedFriends).map(
                (friend, index) => {
                  // If podium rendered, skip top 3 here
                  if (podiumFriends.length >= 3 && index < 3) return null;
                  return (
                    <LeaderboardRow
                      key={friend.id}
                      friend={friend}
                      rank={index + 1}
                      onRemove={removeFriend}
                      isDark={isDark}
                      themeColors={themeColors}
                    />
                  );
                },
              )
            )}
          </View>

          {/* ── How it works ────────────────────── */}
          <View
            style={[
              styles.howItWorks,
              {
                backgroundColor: themeColors.card,
                borderColor: themeColors.borderCard,
              },
            ]}
          >
            <Text
              style={[
                styles.howTitle,
                { color: themeColors.textPrimary },
              ]}
            >
              How Battle Works
            </Text>
            <HowStep
              icon="phone"
              text="Invite friends via WhatsApp using your unique link"
              themeColors={themeColors}
            />
            <HowStep
              icon="link"
              text="Friends join with your invite code automatically"
              themeColors={themeColors}
            />
            <HowStep
              icon="chart"
              text="Everyone's reel count syncs to the leaderboard"
              themeColors={themeColors}
            />
            <HowStep
              icon="trophy"
              text="Compete (or shame each other) for top spot!"
              themeColors={themeColors}
            />
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>

        {/* ── Add Friend Modal ──────────────────── */}
        <Modal
          visible={showAddModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowAddModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.modalCard,
                {
                  backgroundColor: themeColors.cardSolid,
                  borderColor: themeColors.borderCard,
                },
              ]}
            >
              <Text
                style={[
                  styles.modalTitle,
                  { color: themeColors.textPrimary },
                ]}
              >
                Add Friend
              </Text>
              <Text
                style={[
                  styles.modalSubtitle,
                  { color: themeColors.textSecondary },
                ]}
              >
                Enter your friend's name to add them to the leaderboard
              </Text>

              <TextInput
                style={[
                  styles.modalInput,
                  {
                    backgroundColor: themeColors.inputBg,
                    borderColor: themeColors.inputBorder,
                    color: themeColors.textPrimary,
                  },
                ]}
                placeholder="Friend's name..."
                placeholderTextColor={themeColors.textMuted}
                value={newFriendName}
                onChangeText={setNewFriendName}
                autoFocus
                onSubmitEditing={handleAddFriend}
              />

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[
                    styles.modalBtn,
                    styles.modalCancelBtn,
                    {
                      backgroundColor: isDark
                        ? 'rgba(255, 255, 255, 0.08)'
                        : 'rgba(0, 0, 0, 0.05)',
                    },
                  ]}
                  onPress={() => {
                    setNewFriendName('');
                    setShowAddModal(false);
                  }}
                >
                  <Text
                    style={[
                      styles.modalCancelText,
                      { color: themeColors.textSecondary },
                    ]}
                  >
                    Cancel
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalBtn, styles.modalAddBtn]}
                  onPress={handleAddFriend}
                >
                  <Icon name="user" size={14} color="#FFF" />
                  <Text style={styles.modalAddText}>Add Friend</Text>
                </TouchableOpacity>
              </View>

              {/* Divider + WhatsApp option */}
              <View
                style={[
                  styles.modalDivider,
                  { borderTopColor: themeColors.divider },
                ]}
              >
                <Text
                  style={[
                    styles.modalOrText,
                    { color: themeColors.textMuted },
                  ]}
                >
                  or invite via
                </Text>
              </View>
              <TouchableOpacity
                style={styles.modalWhatsApp}
                onPress={() => {
                  setShowAddModal(false);
                  setTimeout(handleWhatsAppInvite, 300);
                }}
              >
                <Icon name="whatsapp" size={20} color="#25D366" />
                <Text style={styles.modalWhatsAppText}>
                  Share WhatsApp Invite
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </AppBackground>
  );
};

// ──────────────────────────────────────────────
// Podium spot (top 3 visual)
// ──────────────────────────────────────────────
const PodiumSpot: React.FC<{
  friend: LeaderboardFriend;
  rank: number;
  isDark: boolean;
  themeColors: any;
}> = ({ friend, rank, isDark, themeColors }) => {
  const badge = getAddictionBadge(friend.totalReels);
  const isFirst = rank === 1;
  const podiumHeight = rank === 1 ? 90 : rank === 2 ? 65 : 50;
  const podiumColor =
    rank === 1
      ? '#FFD700'
      : rank === 2
      ? '#C0C0C0'
      : '#CD7F32';

  return (
    <View style={[podiumStyles.spot, isFirst && podiumStyles.spotFirst]}>
      {/* Crown for 1st */}
      {isFirst && <Icon name="crown" size={24} color="#FFD700" style={{ marginBottom: 4 }} />}

      {/* Avatar */}
      <View
        style={[
          podiumStyles.avatar,
          {
            borderColor: podiumColor,
            backgroundColor: friend.isYou
              ? '#F43F6F'
              : isDark
              ? 'rgba(255, 255, 255, 0.12)'
              : 'rgba(0, 0, 0, 0.08)',
          },
          isFirst && podiumStyles.avatarFirst,
        ]}
      >
        <Text
          style={[
            podiumStyles.avatarText,
            { color: friend.isYou ? '#FFF' : themeColors.textPrimary },
            isFirst && podiumStyles.avatarTextFirst,
          ]}
        >
          {friend.avatarInitial}
        </Text>
      </View>

      {/* Name */}
      <Text
        style={[podiumStyles.name, { color: themeColors.textPrimary }]}
        numberOfLines={1}
      >
        {friend.isYou ? 'You' : friend.name}
      </Text>

      {/* Reel count */}
      <Text style={[podiumStyles.reels, { color: podiumColor }]}>
        {friend.totalReels}
      </Text>
      <Text style={[podiumStyles.reelLabel, { color: themeColors.textMuted }]}>
        reels
      </Text>

      {/* Podium block */}
      <View
        style={[
          podiumStyles.block,
          {
            height: podiumHeight,
            backgroundColor: podiumColor + '22',
            borderColor: podiumColor + '44',
          },
        ]}
      >
        <Text style={[podiumStyles.blockRank, { color: podiumColor }]}>
          #{rank}
        </Text>
      </View>
    </View>
  );
};

const podiumStyles = StyleSheet.create({
  spot: {
    alignItems: 'center',
    flex: 1,
  },
  spotFirst: {
    marginTop: -16,
  },
  crown: {
    fontSize: 22,
    marginBottom: 2,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
  },
  avatarFirst: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 3,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
  },
  avatarTextFirst: {
    fontSize: 20,
  },
  name: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
    maxWidth: 80,
    textAlign: 'center',
  },
  reels: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2,
  },
  reelLabel: {
    fontSize: 9,
    fontWeight: '500',
    marginTop: -2,
  },
  block: {
    width: '100%',
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blockRank: {
    fontSize: 16,
    fontWeight: '800',
  },
});

// ──────────────────────────────────────────────
// How Step row
// ──────────────────────────────────────────────
const HowStep: React.FC<{
  icon: IconName;
  text: string;
  themeColors: any;
}> = ({ icon, text, themeColors }) => (
  <View style={howStyles.row}>
    <View style={[howStyles.iconContainer, { backgroundColor: themeColors.card }]}>
      <Icon name={icon} size={15} color={themeColors.c1 || '#C0503B'} />
    </View>
    <Text style={[howStyles.text, { color: themeColors.textSecondary }]}>
      {text}
    </Text>
  </View>
);

const howStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 12,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
});

// ──────────────────────────────────────────────
// Main styles
// ──────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  container: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },

  // Header
  header: {
    marginVertical: spacing.sm,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    textShadowColor: 'rgba(0, 0, 0, 0.15)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    fontSize: fontSize.sm,
    marginTop: 2,
    lineHeight: 20,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: borderRadius.full,
    gap: 6,
  },
  addBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
  },

  // Invite card
  inviteCard: {
    borderRadius: borderRadius.lg,
    padding: 16,
    marginVertical: spacing.sm,
    shadowColor: '#25D366',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  inviteContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  inviteIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inviteTextWrap: {
    flex: 1,
  },
  inviteTitle: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
  },
  inviteSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    marginTop: 2,
  },

  // Podium
  podiumSection: {
    marginTop: spacing.md,
  },
  podiumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.sm,
  },

  // Section
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },

  // List
  listSection: {
    marginTop: spacing.sm,
  },

  // Empty
  emptyCard: {
    alignItems: 'center',
    padding: spacing.xl,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },

  // How it works
  howItWorks: {
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    marginTop: spacing.md,
  },
  howTitle: {
    fontSize: 15,
    fontWeight: '700',
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 13,
    marginBottom: spacing.md,
    lineHeight: 18,
  },
  modalInput: {
    height: 48,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 15,
    marginBottom: spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  modalBtn: {
    flex: 1,
    height: 44,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  modalCancelBtn: {},
  modalCancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalAddBtn: {
    backgroundColor: '#F43F6F',
  },
  modalAddText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  modalDivider: {
    borderTopWidth: 1,
    marginVertical: spacing.md,
    alignItems: 'center',
    paddingTop: spacing.sm,
  },
  modalOrText: {
    fontSize: 12,
    marginBottom: 8,
  },
  modalWhatsApp: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    backgroundColor: 'rgba(37, 211, 102, 0.1)',
    borderRadius: borderRadius.md,
  },
  modalWhatsAppText: {
    color: '#25D366',
    fontSize: 14,
    fontWeight: '700',
  },
});
