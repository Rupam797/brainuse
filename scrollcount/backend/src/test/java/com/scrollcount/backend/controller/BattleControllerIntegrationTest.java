package com.scrollcount.backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.scrollcount.backend.dto.*;
import com.scrollcount.backend.repository.DailyStatRepository;
import com.scrollcount.backend.repository.FriendshipRepository;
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

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@SuppressWarnings("null")
class BattleControllerIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private DailyStatRepository dailyStatRepository;
    @Autowired private FriendshipRepository friendshipRepository;

    private String tokenA;
    private String tokenB;

    @BeforeEach
    void setUp() throws Exception {
        friendshipRepository.deleteAll();
        dailyStatRepository.deleteAll();
        userRepository.deleteAll();

        tokenA = registerAndGetToken("Alice", "alice@test.com");
        tokenB = registerAndGetToken("Bob", "bob@test.com");
    }

    private String registerAndGetToken(String name, String email) throws Exception {
        RegisterRequest reg = new RegisterRequest();
        reg.setName(name);
        reg.setEmail(email);
        reg.setPassword("password123");

        MvcResult res = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reg)))
                .andExpect(status().isCreated())
                .andReturn();

        return objectMapper.readValue(res.getResponse().getContentAsString(), AuthResponse.class).getAccessToken();
    }

    @Test
    void inviteAndLeaderboardFlowWorksEndToEnd() throws Exception {
        // 1. Alice syncs 45 reels today
        DailyStatDto stat = new DailyStatDto();
        stat.setAppName("instagram");
        stat.setStatDate(LocalDate.now());
        stat.setReelsCount(45);
        stat.setSecondsSpent(900);
        SyncRequest syncReq = new SyncRequest();
        syncReq.setStats(List.of(stat));

        mockMvc.perform(post("/api/stats/sync")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(syncReq)))
                .andExpect(status().isOk());

        // 2. Alice gets her invite code
        MvcResult lbResA = mockMvc.perform(get("/api/battle/leaderboard?range=week")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.inviteCode", hasLength(6)))
                .andReturn();

        BattleLeaderboardResponse respA = objectMapper.readValue(
                lbResA.getResponse().getContentAsString(), BattleLeaderboardResponse.class);
        String aliceCode = respA.getInviteCode();

        // 3. Public /invite/{code} landing page renders cleanly
        mockMvc.perform(get("/invite/" + aliceCode))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString(aliceCode)));

        // 4. Alice cannot join her own code
        mockMvc.perform(post("/api/battle/join")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new JoinBattleRequest(aliceCode))))
                .andExpect(status().isBadRequest());

        // 5. Bob joins via Alice's invite code
        mockMvc.perform(post("/api/battle/join")
                        .header("Authorization", "Bearer " + tokenB)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new JoinBattleRequest(aliceCode))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Alice"))
                .andExpect(jsonPath("$.totalReels").value(45));

        // 6. Both Alice and Bob appear on Bob's sorted leaderboard
        MvcResult lbResB = mockMvc.perform(get("/api/battle/leaderboard?range=week")
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.entries", hasSize(2)))
                .andExpect(jsonPath("$.entries[0].name").value("Alice"))
                .andExpect(jsonPath("$.entries[0].totalReels").value(45))
                .andExpect(jsonPath("$.entries[1].name").value("Bob"))
                .andExpect(jsonPath("$.entries[1].you").value(true))
                .andReturn();

        BattleLeaderboardResponse respB = objectMapper.readValue(
                lbResB.getResponse().getContentAsString(), BattleLeaderboardResponse.class);
        Long aliceId = respB.getEntries().get(0).getId();

        // 7. Bob removes Alice
        mockMvc.perform(delete("/api/battle/friends/" + aliceId)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.removed").value(true));

        mockMvc.perform(get("/api/battle/leaderboard?range=week")
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.entries", hasSize(1)));
    }
}
