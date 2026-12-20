package com.trainershelp.dto.request;

import com.trainershelp.entity.TaskCategory;
import com.trainershelp.entity.TaskFrequency;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class TaskCreateUpdateRequest {

    @NotBlank(message = "Task title is required")
    @Size(max = 150, message = "Title must not exceed 150 characters")
    private String title;

    private String description;

    @NotNull(message = "Category is required")
    private TaskCategory category;

    @NotNull(message = "Frequency is required")
    private TaskFrequency frequency;

    // Comma-separated: "MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY,SATURDAY,SUNDAY"
    private String applicableDays;

    public TaskCreateUpdateRequest() {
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
}
