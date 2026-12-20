package com.trainershelp.dto.response;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class TaskToggleResultDto {
    private Long taskId;
    private boolean completed;
    private LocalDate completionDate;
    private LocalDateTime completedAt;

    public TaskToggleResultDto() {
    }

    public TaskToggleResultDto(Long taskId, boolean completed, LocalDate completionDate, LocalDateTime completedAt) {
        this.taskId = taskId;
        this.completed = completed;
        this.completionDate = completionDate;
        this.completedAt = completedAt;
    }

    public Long getTaskId() {
        return taskId;
    }

    public void setTaskId(Long taskId) {
        this.taskId = taskId;
    }

    public boolean isCompleted() {
        return completed;
    }

    public void setCompleted(boolean completed) {
        this.completed = completed;
    }

    public LocalDate getCompletionDate() {
        return completionDate;
    }

    public void setCompletionDate(LocalDate completionDate) {
        this.completionDate = completionDate;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }
}
