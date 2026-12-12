package com.scrollcount.backend.service;

import com.scrollcount.backend.dto.ActivateSubscriptionRequest;
import com.scrollcount.backend.dto.SubscriptionResponse;
import com.scrollcount.backend.entity.Subscription;
import com.scrollcount.backend.entity.User;
import com.scrollcount.backend.exception.AppException;
import com.scrollcount.backend.repository.SubscriptionRepository;
import com.scrollcount.backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class SubscriptionService {

    private final SubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;

    public SubscriptionService(
            SubscriptionRepository subscriptionRepository,
            UserRepository userRepository) {
        this.subscriptionRepository = subscriptionRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public SubscriptionResponse getStatus(Long userId) {
        return subscriptionRepository.findByUserId(userId)
                .map(sub -> {
                    if (isActiveStatus(sub.getStatus())
                            && sub.getExpiresAt() != null
                            && sub.getExpiresAt().isBefore(LocalDateTime.now())) {
                        sub.setStatus("expired");
                        subscriptionRepository.save(sub);
                    }
                    return toResponse(sub);
                })
                .orElseGet(() -> SubscriptionResponse.builder()
                        .planCode("free")
                        .status("inactive")
                        .pro(false)
                        .trialUsed(false)
                        .build());
    }

    @Transactional
    public SubscriptionResponse activateTrial(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "User not found"));

        Subscription sub = subscriptionRepository.findByUserId(userId)
                .orElseGet(() -> Subscription.builder().user(user).build());

        if (isProActive(sub)) {
            throw new AppException(HttpStatus.CONFLICT, "You already have an active Brainuse Pro plan.");
        }
        if (sub.isTrialUsed()) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Your 7-day free trial has already been used.");
        }

        LocalDateTime now = LocalDateTime.now();
        sub.setPlanCode("pro_trial");
        sub.setStatus("trialing");
        sub.setProvider("trial");
        sub.setExternalToken(null);
        sub.setStartedAt(now);
        sub.setExpiresAt(now.plusDays(7));
        sub.setTrialUsed(true);

        return toResponse(subscriptionRepository.save(sub));
    }

    @Transactional
    public SubscriptionResponse activatePlan(Long userId, ActivateSubscriptionRequest request) {
        String planCode = request.getPlanCode() == null ? "" : request.getPlanCode().trim().toLowerCase();
        if (!"pro_monthly".equals(planCode) && !"pro_yearly".equals(planCode)) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Invalid planCode. Use 'pro_monthly' or 'pro_yearly'.");
        }

        String provider = request.getProvider() == null || request.getProvider().isBlank()
                ? "preview"
                : request.getProvider().trim().toLowerCase();

        // Future Play Store / Razorpay purchases must submit a verification token/receipt
        if (("play_store".equals(provider) || "razorpay".equals(provider))
                && (request.getExternalToken() == null || request.getExternalToken().isBlank())) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Payment token required for " + provider);
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "User not found"));

        Subscription sub = subscriptionRepository.findByUserId(userId)
                .orElseGet(() -> Subscription.builder().user(user).build());

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = "pro_yearly".equals(planCode) ? now.plusDays(365) : now.plusDays(30);

        sub.setPlanCode(planCode);
        sub.setStatus("active");
        sub.setProvider(provider);
        sub.setExternalToken(request.getExternalToken());
        sub.setStartedAt(now);
        sub.setExpiresAt(expiresAt);

        return toResponse(subscriptionRepository.save(sub));
    }

    @Transactional
    public SubscriptionResponse cancelSubscription(Long userId) {
        Subscription sub = subscriptionRepository.findByUserId(userId)
                .orElseGet(() -> null);
        if (sub == null) {
            return SubscriptionResponse.builder()
                    .planCode("free")
                    .status("inactive")
                    .pro(false)
                    .trialUsed(false)
                    .build();
        }
        sub.setStatus("canceled");
        return toResponse(subscriptionRepository.save(sub));
    }

    private boolean isActiveStatus(String status) {
        return "active".equalsIgnoreCase(status) || "trialing".equalsIgnoreCase(status);
    }

    private boolean isProActive(Subscription sub) {
        return isActiveStatus(sub.getStatus())
                && (sub.getExpiresAt() == null || sub.getExpiresAt().isAfter(LocalDateTime.now()));
    }

    private SubscriptionResponse toResponse(Subscription sub) {
        return SubscriptionResponse.builder()
                .planCode(sub.getPlanCode())
                .status(sub.getStatus())
                .pro(isProActive(sub))
                .provider(sub.getProvider())
                .startedAt(sub.getStartedAt())
                .expiresAt(sub.getExpiresAt())
                .trialUsed(sub.isTrialUsed())
                .build();
    }
}
