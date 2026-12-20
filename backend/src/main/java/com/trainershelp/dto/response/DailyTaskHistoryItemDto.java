package com.trainershelp.dto.response;

import com.trainershelp.entity.TaskCategory;

public class DailyTaskHistoryItemDto {
    private Long taskId;
    private String title;
    private TaskCategory category;
    private boolean completed;
    private java.time.LocalDateTime completedAt;

    public DailyTaskHistoryItemDto() {
    }

    public DailyTaskHistoryItemDto(Long taskId, String title, TaskCategory category, boolean completed) {
        this.taskId = taskId;
        this.title = title;
        this.category = category;
        this.completed = completed;
    }

    public DailyTaskHistoryItemDto(Long taskId, String title, TaskCategory category, boolean completed, java.time.LocalDateTime completedAt) {
        this.taskId = taskId;
        this.title = title;
        this.category = category;
        this.completed = completed;
        this.completedAt = completedAt;
    }

    public Long getTaskId() {
        return taskId;
    }

    public void setTaskId(Long taskId) {
        this.taskId = taskId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public TaskCategory getCategory() {
        return category;
    }

    public void setCategory(TaskCategory category) {
        this.category = category;
    }

    public boolean isCompleted() {
        return completed;
    }

    public void setCompleted(boolean completed) {
        this.completed = completed;
    }

    public java.time.LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(java.time.LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }
}
