package com.scrollcount.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
public class BreakdownResponse {
    private List<DayBreakdown> days;

    @Data
    @Builder
    @AllArgsConstructor
    public static class DayBreakdown {
        private LocalDate date;
        private int totalReels;
        private int totalSeconds;
        private List<AppBreakdown> apps;
    }

    @Data
    @Builder
    @AllArgsConstructor
    public static class AppBreakdown {
        private String appName;
        private int reelsCount;
        private int secondsSpent;
    }
}
