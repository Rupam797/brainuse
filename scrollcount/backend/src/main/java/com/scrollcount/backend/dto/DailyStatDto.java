package com.scrollcount.backend.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class DailyStatDto {
    @NotBlank(message = "App name is required")
    private String appName;

    @NotNull(message = "Date is required")
    private LocalDate statDate;

    @Min(value = 0, message = "Reels count must be >= 0")
    private int reelsCount;

    @Min(value = 0, message = "Seconds spent must be >= 0")
    private int secondsSpent;
}
