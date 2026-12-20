package com.trainershelp.dto.response;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class ClientDetailDto {
    private Long id;
    private String fullName;
    private String email;
    private String avatarUrl;
    private String phone;
    private String fitnessGoal;
    private LocalDate dateOfBirth;
    private String status;
    private LocalDateTime joinedAt;

    private int weeklyConsistency;
    private int monthlyConsistency;
    private int totalCompletedTasksWeek;
    private int totalDueTasksWeek;
    private List<DailyConsistencyDto> trendData;
    private List<TaskDto> assignedTasks;

    public ClientDetailDto() {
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

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getFitnessGoal() {
        return fitnessGoal;
    }

    public void setFitnessGoal(String fitnessGoal) {
        this.fitnessGoal = fitnessGoal;
    }

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public void setDateOfBirth(LocalDate dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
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

    public int getMonthlyConsistency() {
        return monthlyConsistency;
    }

    public void setMonthlyConsistency(int monthlyConsistency) {
        this.monthlyConsistency = monthlyConsistency;
    }

    public int getTotalCompletedTasksWeek() {
        return totalCompletedTasksWeek;
    }

    public void setTotalCompletedTasksWeek(int totalCompletedTasksWeek) {
        this.totalCompletedTasksWeek = totalCompletedTasksWeek;
    }

    public int getTotalDueTasksWeek() {
        return totalDueTasksWeek;
    }

    public void setTotalDueTasksWeek(int totalDueTasksWeek) {
        this.totalDueTasksWeek = totalDueTasksWeek;
    }

    public List<DailyConsistencyDto> getTrendData() {
        return trendData;
    }

    public void setTrendData(List<DailyConsistencyDto> trendData) {
        this.trendData = trendData;
    }

    public List<TaskDto> getAssignedTasks() {
        return assignedTasks;
    }

    public void setAssignedTasks(List<TaskDto> assignedTasks) {
        this.assignedTasks = assignedTasks;
    }
}
