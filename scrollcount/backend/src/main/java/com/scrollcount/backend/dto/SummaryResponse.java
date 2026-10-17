package com.scrollcount.backend.dto;

import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
public class SummaryResponse {
    private int totalReels;
    private int totalSeconds;
    private Map<String, Integer> reelsByApp;
    private Map<String, Integer> secondsByApp;
    private LocalDate from;
    private LocalDate to;

    public SummaryResponse(int totalReels, int totalSeconds, Map<String, Integer> reelsByApp, Map<String, Integer> secondsByApp, LocalDate from, LocalDate to) {
        this.totalReels = totalReels;
        this.totalSeconds = totalSeconds;
        this.reelsByApp = reelsByApp;
        this.secondsByApp = secondsByApp;
        this.from = from;
        this.to = to;
    }
}
