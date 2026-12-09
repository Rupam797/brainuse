package com.scrollcount.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BattleFriendDto {
    private Long id;
    private String name;
    private String picture;
    private int totalReels;
    private int totalSeconds;
    private boolean you;
}
