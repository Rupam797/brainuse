package com.scrollcount.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BattleLeaderboardResponse {
    private String inviteCode;
    private String range;
    private List<BattleFriendDto> entries;
}
