package com.scrollcount.backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.scrollcount.backend.dto.ActivateSubscriptionRequest;
import com.scrollcount.backend.dto.AuthResponse;
import com.scrollcount.backend.dto.RegisterRequest;
import com.scrollcount.backend.repository.DailyStatRepository;
import com.scrollcount.backend.repository.SubscriptionRepository;
import com.scrollcount.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@SuppressWarnings("null")
class SubscriptionControllerIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private DailyStatRepository dailyStatRepository;
    @Autowired private SubscriptionRepository subscriptionRepository;

    private String token;

    @BeforeEach
    void setUp() throws Exception {
        subscriptionRepository.deleteAll();
        dailyStatRepository.deleteAll();
        userRepository.deleteAll();

        RegisterRequest reg = new RegisterRequest();
        reg.setName("Pro User");
        reg.setEmail("pro@test.com");
        reg.setPassword("password123");

        MvcResult res = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reg)))
                .andExpect(status().isCreated())
                .andReturn();

        token = objectMapper.readValue(res.getResponse().getContentAsString(), AuthResponse.class).getAccessToken();
    }

    @Test
    void subscriptionTrialActivateAndCancelLifecycle() throws Exception {
        // 1. Default status is free / inactive
        mockMvc.perform(get("/api/subscription/status")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.planCode").value("free"))
                .andExpect(jsonPath("$.pro").value(false))
                .andExpect(jsonPath("$.trialUsed").value(false));

        // 2. Start 7-day free trial
        mockMvc.perform(post("/api/subscription/activate-trial")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.planCode").value("pro_trial"))
                .andExpect(jsonPath("$.status").value("trialing"))
                .andExpect(jsonPath("$.pro").value(true))
                .andExpect(jsonPath("$.trialUsed").value(true));

        // 3. Cancel trial -> returns to non-pro, trialUsed stays true
        mockMvc.perform(post("/api/subscription/cancel")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("canceled"))
                .andExpect(jsonPath("$.pro").value(false))
                .andExpect(jsonPath("$.trialUsed").value(true));

        // 4. Second trial attempt is rejected
        mockMvc.perform(post("/api/subscription/activate-trial")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());

        // 5. Activate yearly preview plan -> pro becomes true
        ActivateSubscriptionRequest activateReq = new ActivateSubscriptionRequest("pro_yearly", "preview", null);
        mockMvc.perform(post("/api/subscription/activate")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(activateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.planCode").value("pro_yearly"))
                .andExpect(jsonPath("$.status").value("active"))
                .andExpect(jsonPath("$.pro").value(true));
    }
}
