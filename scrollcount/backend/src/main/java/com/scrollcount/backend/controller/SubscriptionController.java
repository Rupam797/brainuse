package com.scrollcount.backend.controller;

import com.scrollcount.backend.dto.ActivateSubscriptionRequest;
import com.scrollcount.backend.dto.SubscriptionResponse;
import com.scrollcount.backend.service.SubscriptionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/subscription")
@Tag(name = "Subscription", description = "Brainuse Pro subscription & trial entitlement")
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    public SubscriptionController(SubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    @GetMapping("/status")
    @Operation(summary = "Get current user's subscription & Pro entitlement status")
    public ResponseEntity<SubscriptionResponse> getStatus(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(subscriptionService.getStatus(userId));
    }

    @PostMapping("/activate-trial")
    @Operation(summary = "Activate one-time 7-day free Pro trial")
    public ResponseEntity<SubscriptionResponse> activateTrial(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(subscriptionService.activateTrial(userId));
    }

    @PostMapping("/activate")
    @Operation(summary = "Activate Pro subscription plan (preview or payment-verified token)")
    public ResponseEntity<SubscriptionResponse> activatePlan(
            Authentication auth,
            @Valid @RequestBody ActivateSubscriptionRequest request) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(subscriptionService.activatePlan(userId, request));
    }

    @PostMapping("/cancel")
    @Operation(summary = "Cancel active Pro subscription")
    public ResponseEntity<SubscriptionResponse> cancelSubscription(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(subscriptionService.cancelSubscription(userId));
    }
}
