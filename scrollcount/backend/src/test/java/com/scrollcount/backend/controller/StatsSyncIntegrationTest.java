package com.scrollcount.backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.scrollcount.backend.dto.*;
import com.scrollcount.backend.entity.User;
import com.scrollcount.backend.repository.DailyStatRepository;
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

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class StatsSyncIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private DailyStatRepository dailyStatRepository;

    private String accessToken;

    @BeforeEach
    void setUp() throws Exception {
        dailyStatRepository.deleteAll();
        userRepository.deleteAll();

        // Register a test user
        RegisterRequest reg = new RegisterRequest();
        reg.setName("Test User");
        reg.setEmail("sync-test@test.com");
        reg.setPassword("password123");

        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reg)))
                .andExpect(status().isCreated())
                .andReturn();

        AuthResponse authResponse = objectMapper.readValue(
                result.getResponse().getContentAsString(), AuthResponse.class);
        accessToken = authResponse.getAccessToken();
    }

    @Test
    void syncAndRetrieveStats() throws Exception {
        // Sync some stats
        DailyStatDto stat1 = new DailyStatDto();
        stat1.setAppName("instagram");
        stat1.setStatDate(LocalDate.now());
        stat1.setReelsCount(25);
        stat1.setSecondsSpent(1500);

        DailyStatDto stat2 = new DailyStatDto();
        stat2.setAppName("facebook");
        stat2.setStatDate(LocalDate.now());
        stat2.setReelsCount(10);
        stat2.setSecondsSpent(600);

        SyncRequest syncReq = new SyncRequest();
        syncReq.setStats(List.of(stat1, stat2));

        mockMvc.perform(post("/api/stats/sync")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(syncReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.synced").value(2));

        // Verify idempotency: sync again with updated counts
        stat1.setReelsCount(30);
        syncReq.setStats(List.of(stat1));

        mockMvc.perform(post("/api/stats/sync")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(syncReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.synced").value(1));

        // Get summary
        mockMvc.perform(get("/api/stats/summary?range=day")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalReels").value(40)) // 30 + 10
                .andExpect(jsonPath("$.reelsByApp.instagram").value(30));
    }
}
