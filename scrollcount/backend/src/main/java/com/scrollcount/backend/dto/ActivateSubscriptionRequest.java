package com.scrollcount.backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class ActivateSubscriptionRequest {
    @NotBlank(message = "planCode is required")
    private String planCode; // pro_monthly, pro_yearly

    private String provider; // preview, play_store, razorpay
    private String externalToken;
}
