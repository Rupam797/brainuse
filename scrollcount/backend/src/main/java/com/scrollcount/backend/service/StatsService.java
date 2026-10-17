package com.scrollcount.backend.service;

import com.scrollcount.backend.dto.*;
import com.scrollcount.backend.entity.DailyStat;
import com.scrollcount.backend.entity.User;
import com.scrollcount.backend.exception.AppException;
import com.scrollcount.backend.repository.DailyStatRepository;
import com.scrollcount.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class StatsService {

    private final DailyStatRepository dailyStatRepository;
    private final UserRepository userRepository;

    public StatsService(DailyStatRepository dailyStatRepository, UserRepository userRepository) {
        this.dailyStatRepository = dailyStatRepository;
        this.userRepository = userRepository;
    }

    /**
     * Idempotent bulk upsert: for each stat, if a row with (user, app, date) exists,
     * update counts; otherwise insert a new row.
     */
    @Transactional
    public int syncStats(Long userId, SyncRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "User not found"));

        int count = 0;
        for (DailyStatDto dto : request.getStats()) {
            Optional<DailyStat> existing = dailyStatRepository
                    .findByUserIdAndAppNameAndStatDate(userId, dto.getAppName(), dto.getStatDate());

            if (existing.isPresent()) {
                DailyStat stat = existing.get();
                stat.setReelsCount(dto.getReelsCount());
                stat.setSecondsSpent(dto.getSecondsSpent());
                dailyStatRepository.save(stat);
            } else {
                DailyStat stat = DailyStat.builder()
                        .user(user)
                        .appName(dto.getAppName())
                        .statDate(dto.getStatDate())
                        .reelsCount(dto.getReelsCount())
                        .secondsSpent(dto.getSecondsSpent())
                        .build();
                dailyStatRepository.save(stat);
            }
            count++;
        }
        return count;
    }

    public SummaryResponse getSummary(Long userId, String range) {
        LocalDate today = LocalDate.now();
        LocalDate from;

        switch (range) {
            case "week" -> from = today.minusDays(6);
            case "month" -> from = today.minusDays(29);
            default -> from = today; // "day"
        }

        List<DailyStat> stats = dailyStatRepository
                .findByUserIdAndStatDateBetweenOrderByStatDateAsc(userId, from, today);

        Map<String, Integer> reelsByApp = new LinkedHashMap<>();
        Map<String, Integer> secondsByApp = new LinkedHashMap<>();
        int totalReels = 0;
        int totalSeconds = 0;

        for (DailyStat s : stats) {
            totalReels += s.getReelsCount();
            totalSeconds += s.getSecondsSpent();
            reelsByApp.merge(s.getAppName(), s.getReelsCount(), Integer::sum);
            secondsByApp.merge(s.getAppName(), s.getSecondsSpent(), Integer::sum);
        }

        return SummaryResponse.builder()
                .totalReels(totalReels)
                .totalSeconds(totalSeconds)
                .reelsByApp(reelsByApp)
                .secondsByApp(secondsByApp)
                .from(from)
                .to(today)
                .build();
    }

    public BreakdownResponse getBreakdown(Long userId, LocalDate from, LocalDate to) {
        List<DailyStat> stats = dailyStatRepository
                .findByUserIdAndStatDateBetweenOrderByStatDateAsc(userId, from, to);

        // Group by date
        Map<LocalDate, List<DailyStat>> grouped = stats.stream()
                .collect(Collectors.groupingBy(DailyStat::getStatDate, LinkedHashMap::new, Collectors.toList()));

        List<BreakdownResponse.DayBreakdown> days = new ArrayList<>();
        for (Map.Entry<LocalDate, List<DailyStat>> entry : grouped.entrySet()) {
            List<BreakdownResponse.AppBreakdown> apps = entry.getValue().stream()
                    .map(s -> BreakdownResponse.AppBreakdown.builder()
                            .appName(s.getAppName())
                            .reelsCount(s.getReelsCount())
                            .secondsSpent(s.getSecondsSpent())
                            .build())
                    .collect(Collectors.toList());

            int dayReels = entry.getValue().stream().mapToInt(DailyStat::getReelsCount).sum();
            int daySeconds = entry.getValue().stream().mapToInt(DailyStat::getSecondsSpent).sum();

            days.add(BreakdownResponse.DayBreakdown.builder()
                    .date(entry.getKey())
                    .totalReels(dayReels)
                    .totalSeconds(daySeconds)
                    .apps(apps)
                    .build());
        }

        return BreakdownResponse.builder().days(days).build();
    }

    public StreakResponse getStreaks(Long userId) {
        List<LocalDate> activeDates = dailyStatRepository.findActiveDatesByUserId(userId);

        if (activeDates.isEmpty()) {
            return StreakResponse.builder()
                    .currentStreak(0)
                    .longestStreak(0)
                    .totalActiveDays(0)
                    .build();
        }

        int currentStreak = 0;
        int longestStreak = 0;
        int streak = 1;
        LocalDate today = LocalDate.now();

        // Calculate streaks from sorted active dates
        for (int i = 1; i < activeDates.size(); i++) {
            if (activeDates.get(i).equals(activeDates.get(i - 1).plusDays(1))) {
                streak++;
            } else {
                longestStreak = Math.max(longestStreak, streak);
                streak = 1;
            }
        }
        longestStreak = Math.max(longestStreak, streak);

        // Current streak: count consecutive days ending today or yesterday
        currentStreak = 1;
        LocalDate lastDate = activeDates.get(activeDates.size() - 1);
        if (!lastDate.equals(today) && !lastDate.equals(today.minusDays(1))) {
            currentStreak = 0;
        } else {
            for (int i = activeDates.size() - 2; i >= 0; i--) {
                if (activeDates.get(i).equals(activeDates.get(i + 1).minusDays(1))) {
                    currentStreak++;
                } else {
                    break;
                }
            }
        }

        return StreakResponse.builder()
                .currentStreak(currentStreak)
                .longestStreak(longestStreak)
                .totalActiveDays(activeDates.size())
                .build();
    }
}
