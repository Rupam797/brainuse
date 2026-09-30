package com.scrollcount.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Data
@Builder
@AllArgsConstructor
public class SummaryResponse {
    private int totalReels;
    private int totalSeconds;
    private Map<String, Integer> reelsByApp;
    private Map<String, Integer> secondsByApp;
    private LocalDate from;
    private LocalDate to;
}
