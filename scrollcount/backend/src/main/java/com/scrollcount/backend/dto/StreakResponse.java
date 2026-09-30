package com.scrollcount.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@AllArgsConstructor
public class StreakResponse {
    private int currentStreak;
    private int longestStreak;
    private int totalActiveDays;
}
