package com.trainershelp.dto.response;

import com.trainershelp.entity.TaskCategory;
import com.trainershelp.entity.TaskFrequency;

import java.time.LocalDateTime;

public class TaskDto {
    private Long id;
    private Long clientId;
    private String title;
    private String description;
    private TaskCategory category;
    private TaskFrequency frequency;
    private String applicableDays;
    private Boolean isActive;
    private Boolean completedToday;
    private LocalDateTime completedAt;
    private LocalDateTime createdAt;

    public TaskDto() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getClientId() {
        return clientId;
    }

    public void setClientId(Long clientId) {
        this.clientId = clientId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public TaskCategory getCategory() {
        return category;
    }

    public void setCategory(TaskCategory category) {
        this.category = category;
    }

    public TaskFrequency getFrequency() {
        return frequency;
    }

    public void setFrequency(TaskFrequency frequency) {
        this.frequency = frequency;
    }

    public String getApplicableDays() {
        return applicableDays;
    }

    public void setApplicableDays(String applicableDays) {
        this.applicableDays = applicableDays;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean active) {
        isActive = active;
    }

    public Boolean getCompletedToday() {
        return completedToday;
    }

    public void setCompletedToday(Boolean completedToday) {
        this.completedToday = completedToday;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
