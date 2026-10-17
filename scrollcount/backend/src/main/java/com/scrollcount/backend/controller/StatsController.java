package com.scrollcount.backend.controller;

import com.scrollcount.backend.dto.*;
import com.scrollcount.backend.service.StatsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/stats")
@Tag(name = "Stats", description = "Sync and query daily usage statistics")
public class StatsController {

    private final StatsService statsService;

    public StatsController(StatsService statsService) {
        this.statsService = statsService;
    }

    @PostMapping("/sync")
    @Operation(summary = "Bulk upsert daily stats (idempotent)")
    public ResponseEntity<Map<String, Object>> sync(
            Authentication auth,
            @Valid @RequestBody SyncRequest request) {
        Long userId = (Long) auth.getPrincipal();
        int count = statsService.syncStats(userId, request);
        return ResponseEntity.ok(Map.of("synced", count));
    }

    @GetMapping("/summary")
    @Operation(summary = "Get usage summary for day/week/month")
    public ResponseEntity<SummaryResponse> summary(
            Authentication auth,
            @RequestParam(defaultValue = "day") String range) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(statsService.getSummary(userId, range));
    }

    @GetMapping("/breakdown")
    @Operation(summary = "Get daily breakdown for a date range")
    public ResponseEntity<BreakdownResponse> breakdown(
            Authentication auth,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(statsService.getBreakdown(userId, from, to));
    }

    @GetMapping("/streaks")
    @Operation(summary = "Get usage streak information")
    public ResponseEntity<StreakResponse> streaks(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(statsService.getStreaks(userId));
    }
}
