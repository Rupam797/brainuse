package com.scrollcount.backend.controller;

import com.scrollcount.backend.dto.BattleFriendDto;
import com.scrollcount.backend.dto.BattleLeaderboardResponse;
import com.scrollcount.backend.dto.JoinBattleRequest;
import com.scrollcount.backend.service.BattleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/battle")
@Tag(name = "Battle", description = "Friend invitations and leaderboard")
public class BattleController {

    private final BattleService battleService;

    public BattleController(BattleService battleService) {
        this.battleService = battleService;
    }

    @GetMapping("/leaderboard")
    @Operation(summary = "Get current user's invite code and Battle leaderboard")
    public ResponseEntity<BattleLeaderboardResponse> leaderboard(
            Authentication auth,
            @RequestParam(defaultValue = "week") String range) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(battleService.getLeaderboard(userId, range));
    }

    @PostMapping("/join")
    @Operation(summary = "Join a friend's Battle leaderboard using an invite code")
    public ResponseEntity<BattleFriendDto> join(
            Authentication auth,
            @Valid @RequestBody JoinBattleRequest request) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(battleService.joinByInviteCode(userId, request.getInviteCode()));
    }

    @DeleteMapping("/friends/{friendId}")
    @Operation(summary = "Remove a friend from your Battle leaderboard")
    public ResponseEntity<Map<String, Boolean>> removeFriend(
            Authentication auth,
            @PathVariable Long friendId) {
        Long userId = (Long) auth.getPrincipal();
        battleService.removeFriend(userId, friendId);
        return ResponseEntity.ok(Map.of("removed", true));
    }
}
