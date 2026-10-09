package com.scrollcount.backend.service;

import com.scrollcount.backend.dto.*;
import com.scrollcount.backend.entity.DailyStat;
import com.scrollcount.backend.entity.User;
import com.scrollcount.backend.repository.DailyStatRepository;
import com.scrollcount.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.*;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@SuppressWarnings("null")
class StatsServiceTest {

    @Mock private DailyStatRepository dailyStatRepository;
    @Mock private UserRepository userRepository;
    @InjectMocks private StatsService statsService;

    private User testUser;

    @BeforeEach
    void setUp() {
        testUser = User.builder().id(1L).name("Test").email("test@test.com").build();
    }

    @Test
    void syncStats_insertsNewRecords() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(dailyStatRepository.findByUserIdAndAppNameAndStatDate(anyLong(), anyString(), any()))
                .thenReturn(Optional.empty());
        when(dailyStatRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        DailyStatDto dto = new DailyStatDto();
        dto.setAppName("instagram");
        dto.setStatDate(LocalDate.now());
        dto.setReelsCount(42);
        dto.setSecondsSpent(3600);

        SyncRequest request = new SyncRequest();
        request.setStats(List.of(dto));

        int count = statsService.syncStats(1L, request);

        assertThat(count).isEqualTo(1);
        verify(dailyStatRepository, times(1)).save(any(DailyStat.class));
    }

    @Test
    void syncStats_updatesExistingRecords() {
        DailyStat existing = DailyStat.builder()
                .id(10L).user(testUser).appName("instagram")
                .statDate(LocalDate.now()).reelsCount(10).secondsSpent(600)
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(dailyStatRepository.findByUserIdAndAppNameAndStatDate(1L, "instagram", LocalDate.now()))
                .thenReturn(Optional.of(existing));
        when(dailyStatRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        DailyStatDto dto = new DailyStatDto();
        dto.setAppName("instagram");
        dto.setStatDate(LocalDate.now());
        dto.setReelsCount(50);
        dto.setSecondsSpent(4000);

        SyncRequest request = new SyncRequest();
        request.setStats(List.of(dto));

        int count = statsService.syncStats(1L, request);

        assertThat(count).isEqualTo(1);
        assertThat(existing.getReelsCount()).isEqualTo(50);
        assertThat(existing.getSecondsSpent()).isEqualTo(4000);
    }

    @Test
    void getSummary_aggregatesCorrectly() {
        LocalDate today = LocalDate.now();
        List<DailyStat> stats = List.of(
                DailyStat.builder().appName("instagram").statDate(today).reelsCount(30).secondsSpent(1800).build(),
                DailyStat.builder().appName("facebook").statDate(today).reelsCount(10).secondsSpent(600).build()
        );

        when(dailyStatRepository.findByUserIdAndStatDateBetweenOrderByStatDateAsc(eq(1L), any(), any()))
                .thenReturn(stats);

        SummaryResponse summary = statsService.getSummary(1L, "day");

        assertThat(summary.getTotalReels()).isEqualTo(40);
        assertThat(summary.getTotalSeconds()).isEqualTo(2400);
        assertThat(summary.getReelsByApp()).containsEntry("instagram", 30);
        assertThat(summary.getReelsByApp()).containsEntry("facebook", 10);
    }

    @Test
    void getStreaks_calculatesCorrectly() {
        LocalDate today = LocalDate.now();
        List<LocalDate> dates = List.of(
                today.minusDays(4), today.minusDays(3), today.minusDays(2),
                today.minusDays(1), today
        );

        when(dailyStatRepository.findActiveDatesByUserId(1L)).thenReturn(dates);

        StreakResponse streaks = statsService.getStreaks(1L);

        assertThat(streaks.getCurrentStreak()).isEqualTo(5);
        assertThat(streaks.getLongestStreak()).isEqualTo(5);
        assertThat(streaks.getTotalActiveDays()).isEqualTo(5);
    }

    @Test
    void getStreaks_handlesGaps() {
        LocalDate today = LocalDate.now();
        List<LocalDate> dates = List.of(
                today.minusDays(10), today.minusDays(9), today.minusDays(8), // 3-day streak
                today.minusDays(5),  // gap
                today.minusDays(1), today  // 2-day current streak
        );

        when(dailyStatRepository.findActiveDatesByUserId(1L)).thenReturn(dates);

        StreakResponse streaks = statsService.getStreaks(1L);

        assertThat(streaks.getCurrentStreak()).isEqualTo(2);
        assertThat(streaks.getLongestStreak()).isEqualTo(3);
        assertThat(streaks.getTotalActiveDays()).isEqualTo(6);
    }
}
