package com.trainershelp.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public class ClientSummaryDto {
    private Long id;
    private String fullName;
    private String email;
    private String avatarUrl;
    private String status;
    private String lastActive;
    private LocalDateTime joinedAt;
    private int weeklyConsistency; // 0 - 100%
    private List<DailyConsistencyDto> sparklineData;

    public ClientSummaryDto() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getAvatarUrl() {
        return avatarUrl;
    }

    public void setAvatarUrl(String avatarUrl) {
        this.avatarUrl = avatarUrl;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getLastActive() {
        return lastActive;
    }

    public void setLastActive(String lastActive) {
        this.lastActive = lastActive;
    }

    public LocalDateTime getJoinedAt() {
        return joinedAt;
    }

    public void setJoinedAt(LocalDateTime joinedAt) {
        this.joinedAt = joinedAt;
    }

    public int getWeeklyConsistency() {
        return weeklyConsistency;
    }

    public void setWeeklyConsistency(int weeklyConsistency) {
        this.weeklyConsistency = weeklyConsistency;
    }

    public List<DailyConsistencyDto> getSparklineData() {
        return sparklineData;
    }

    public void setSparklineData(List<DailyConsistencyDto> sparklineData) {
        this.sparklineData = sparklineData;
    }
}
