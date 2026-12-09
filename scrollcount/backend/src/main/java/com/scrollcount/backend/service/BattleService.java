package com.scrollcount.backend.service;

import com.scrollcount.backend.dto.BattleFriendDto;
import com.scrollcount.backend.dto.BattleLeaderboardResponse;
import com.scrollcount.backend.entity.Friendship;
import com.scrollcount.backend.entity.User;
import com.scrollcount.backend.exception.AppException;
import com.scrollcount.backend.repository.DailyStatRepository;
import com.scrollcount.backend.repository.FriendshipRepository;
import com.scrollcount.backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.util.*;

@Service
public class BattleService {

    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final FriendshipRepository friendshipRepository;
    private final DailyStatRepository dailyStatRepository;

    public BattleService(
            UserRepository userRepository,
            FriendshipRepository friendshipRepository,
            DailyStatRepository dailyStatRepository) {
        this.userRepository = userRepository;
        this.friendshipRepository = friendshipRepository;
        this.dailyStatRepository = dailyStatRepository;
    }

    @Transactional
    public String ensureInviteCode(User user) {
        if (user.getInviteCode() != null && !user.getInviteCode().isBlank()) {
            return user.getInviteCode();
        }
        String code;
        do {
            StringBuilder sb = new StringBuilder(6);
            for (int i = 0; i < 6; i++) {
                sb.append(CODE_CHARS.charAt(RANDOM.nextInt(CODE_CHARS.length())));
            }
            code = sb.toString();
        } while (userRepository.existsByInviteCode(code));

        user.setInviteCode(code);
        userRepository.save(user);
        return code;
    }

    @Transactional
    public BattleLeaderboardResponse getLeaderboard(Long userId, String range) {
        User currentUser = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "User not found"));

        String inviteCode = ensureInviteCode(currentUser);
        String normalizedRange = normalizeRange(range);

        List<Friendship> friendships = friendshipRepository.findAllByUserIdWithFriend(userId);
        List<User> participants = new ArrayList<>();
        participants.add(currentUser);
        for (Friendship f : friendships) {
            participants.add(f.getFriend());
        }

        List<Long> userIds = participants.stream().map(User::getId).toList();
        LocalDate to = LocalDate.now();
        LocalDate from = switch (normalizedRange) {
            case "day" -> to;
            case "all" -> LocalDate.of(2020, 1, 1);
            default -> to.minusDays(6); // "week" = past 7 days
        };

        Map<Long, int[]> totalsMap = new HashMap<>();
        if (!userIds.isEmpty()) {
            List<Object[]> rows = dailyStatRepository.sumStatsByUserIdsAndDateBetween(userIds, from, to);
            for (Object[] row : rows) {
                Long uid = ((Number) row[0]).longValue();
                int reels = ((Number) row[1]).intValue();
                int seconds = ((Number) row[2]).intValue();
                totalsMap.put(uid, new int[]{reels, seconds});
            }
        }

        List<BattleFriendDto> entries = new ArrayList<>();
        for (User u : participants) {
            int[] stats = totalsMap.getOrDefault(u.getId(), new int[]{0, 0});
            entries.add(BattleFriendDto.builder()
                    .id(u.getId())
                    .name(u.getName())
                    .picture(u.getPicture())
                    .totalReels(stats[0])
                    .totalSeconds(stats[1])
                    .you(u.getId().equals(userId))
                    .build());
        }

        entries.sort(Comparator.comparingInt(BattleFriendDto::getTotalReels).reversed());

        return BattleLeaderboardResponse.builder()
                .inviteCode(inviteCode)
                .range(normalizedRange)
                .entries(entries)
                .build();
    }

    @Transactional
    public BattleFriendDto joinByInviteCode(Long userId, String rawCode) {
        String cleanCode = rawCode == null ? "" : rawCode.trim().toUpperCase().replaceAll("[^A-Z0-9]", "");
        if (cleanCode.length() < 4) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Please enter a valid invite code.");
        }

        User currentUser = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "User not found"));
        String myCode = ensureInviteCode(currentUser);

        if (cleanCode.equalsIgnoreCase(myCode)) {
            throw new AppException(HttpStatus.BAD_REQUEST, "That is your own invite code. Share it with friends!");
        }

        User friend = userRepository.findByInviteCodeIgnoreCase(cleanCode)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "No Brainuse user found with invite code " + cleanCode));

        if (!friendshipRepository.existsByUserIdAndFriendId(userId, friend.getId())) {
            friendshipRepository.save(Friendship.builder().user(currentUser).friend(friend).build());
        }
        if (!friendshipRepository.existsByUserIdAndFriendId(friend.getId(), userId)) {
            friendshipRepository.save(Friendship.builder().user(friend).friend(currentUser).build());
        }

        LocalDate to = LocalDate.now();
        LocalDate from = to.minusDays(6);
        List<Object[]> rows = dailyStatRepository.sumStatsByUserIdsAndDateBetween(List.of(friend.getId()), from, to);
        int reels = 0;
        int seconds = 0;
        if (!rows.isEmpty()) {
            reels = ((Number) rows.get(0)[1]).intValue();
            seconds = ((Number) rows.get(0)[2]).intValue();
        }

        return BattleFriendDto.builder()
                .id(friend.getId())
                .name(friend.getName())
                .picture(friend.getPicture())
                .totalReels(reels)
                .totalSeconds(seconds)
                .you(false)
                .build();
    }

    @Transactional
    public void removeFriend(Long userId, Long friendId) {
        if (userId.equals(friendId)) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Cannot remove yourself");
        }
        friendshipRepository.deleteByUserIdAndFriendId(userId, friendId);
        friendshipRepository.deleteByUserIdAndFriendId(friendId, userId);
    }

    private String normalizeRange(String range) {
        if ("day".equalsIgnoreCase(range)) return "day";
        if ("all".equalsIgnoreCase(range)) return "all";
        return "week";
    }
}
