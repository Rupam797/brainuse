package com.scrollcount.backend.service;

import com.scrollcount.backend.dto.*;
import com.scrollcount.backend.entity.User;
import com.scrollcount.backend.exception.AppException;
import com.scrollcount.backend.repository.DailyStatRepository;
import com.scrollcount.backend.repository.SubscriptionRepository;
import com.scrollcount.backend.repository.UserRepository;
import com.scrollcount.backend.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.Map;
import java.util.UUID;
import org.springframework.web.client.RestTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@SuppressWarnings("null")
public class AuthService {

    private final UserRepository userRepository;
    private final DailyStatRepository dailyStatRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthService(
            UserRepository userRepository,
            DailyStatRepository dailyStatRepository,
            SubscriptionRepository subscriptionRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider tokenProvider) {
        this.userRepository = userRepository;
        this.dailyStatRepository = dailyStatRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new AppException(HttpStatus.CONFLICT, "Email already registered");
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .build();

        user = userRepository.save(user);

        return buildAuthResponse(user);
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AppException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new AppException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        return buildAuthResponse(user);
    }

    @Transactional
    public AuthResponse loginWithGoogle(String idToken) {
        RestTemplate restTemplate = new RestTemplate();
        String url = "https://oauth2.googleapis.com/tokeninfo?id_token=" + idToken;
        Map<String, Object> payload;
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> resp = restTemplate.getForObject(url, Map.class);
            payload = resp;
        } catch (Exception e) {
            throw new AppException(HttpStatus.UNAUTHORIZED, "Invalid or expired Google token");
        }

        if (payload == null || !payload.containsKey("email")) {
            throw new AppException(HttpStatus.UNAUTHORIZED, "Google token missing email");
        }

        String email = (String) payload.get("email");
        String name = (String) payload.getOrDefault("name", email.split("@")[0]);
        String picture = (String) payload.get("picture");

        User user = userRepository.findByEmail(email).map(existingUser -> {
            if (picture != null && !picture.equals(existingUser.getPicture())) {
                existingUser.setPicture(picture);
                if (name != null) existingUser.setName(name);
                return userRepository.save(existingUser);
            }
            return existingUser;
        }).orElseGet(() -> {
            User newUser = User.builder()
                    .name(name)
                    .email(email)
                    .picture(picture)
                    .passwordHash(passwordEncoder.encode(UUID.randomUUID().toString()))
                    .build();
            return userRepository.save(newUser);
        });

        return buildAuthResponse(user);
    }

    public AuthResponse refresh(RefreshRequest request) {
        String refreshToken = request.getRefreshToken();

        if (!tokenProvider.validateToken(refreshToken)
                || !"refresh".equals(tokenProvider.getTokenType(refreshToken))) {
            throw new AppException(HttpStatus.UNAUTHORIZED, "Invalid refresh token");
        }

        Long userId = tokenProvider.getUserIdFromToken(refreshToken);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(HttpStatus.UNAUTHORIZED, "User not found"));

        return buildAuthResponse(user);
    }

    @Transactional
    public void deleteAccount(Long userId) {
        subscriptionRepository.deleteAllByUserId(userId);
        dailyStatRepository.deleteAllByUserId(userId);
        userRepository.deleteById(userId);
    }

    private AuthResponse buildAuthResponse(User user) {
        return AuthResponse.builder()
                .accessToken(tokenProvider.generateAccessToken(user.getId(), user.getEmail()))
                .refreshToken(tokenProvider.generateRefreshToken(user.getId(), user.getEmail()))
                .name(user.getName())
                .email(user.getEmail())
                .picture(user.getPicture())
                .build();
    }
}
