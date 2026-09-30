package com.scrollcount.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "daily_stats",
       uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "app_name", "stat_date"}))
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class DailyStat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "app_name", nullable = false, length = 100)
    private String appName;

    @Column(name = "stat_date", nullable = false)
    private LocalDate statDate;

    @Column(name = "reels_count", nullable = false)
    private Integer reelsCount;

    @Column(name = "seconds_spent", nullable = false)
    private Integer secondsSpent;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
