package com.scrollcount.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;
import java.util.List;

@Data
public class SyncRequest {
    @NotEmpty(message = "Stats list must not be empty")
    @Valid
    private List<DailyStatDto> stats;
}
