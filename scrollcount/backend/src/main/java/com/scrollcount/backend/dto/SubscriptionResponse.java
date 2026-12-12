package com.scrollcount.backend.dto;

import lombok.*;
import java.time.LocalDateTime;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class SubscriptionResponse {
    private String planCode;
    private String status;
    private boolean pro;
    private String provider;
    private LocalDateTime startedAt;
    private LocalDateTime expiresAt;
    private boolean trialUsed;
}
