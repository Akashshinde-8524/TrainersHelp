package com.trainershelp.dto.response;

import java.util.List;

public class ClientDashboardDto {
    private int weeklyConsistency;
    private int completedTasksToday;
    private int totalTasksDueToday;
    private List<TaskDto> todayTasks;
    private List<DailyConsistencyDto> weeklyTrend;

    // Quick stats
    private int caloriesTarget = 2400;
    private int caloriesConsumed = 0;
    private String activeTime = "0h 0m";

    // Connected Coach info
    private Long trainerId;
    private String trainerName;
    private String trainerAvatar;
    private String trainerEmail;
    private String trainerBio;

    public ClientDashboardDto() {
    }

    public int getWeeklyConsistency() {
        return weeklyConsistency;
    }

    public void setWeeklyConsistency(int weeklyConsistency) {
        this.weeklyConsistency = weeklyConsistency;
    }

    public int getCompletedTasksToday() {
        return completedTasksToday;
    }

    public void setCompletedTasksToday(int completedTasksToday) {
        this.completedTasksToday = completedTasksToday;
    }

    public int getTotalTasksDueToday() {
        return totalTasksDueToday;
    }

    public void setTotalTasksDueToday(int totalTasksDueToday) {
        this.totalTasksDueToday = totalTasksDueToday;
    }

    public List<TaskDto> getTodayTasks() {
        return todayTasks;
    }

    public void setTodayTasks(List<TaskDto> todayTasks) {
        this.todayTasks = todayTasks;
    }

    public List<DailyConsistencyDto> getWeeklyTrend() {
        return weeklyTrend;
    }

    public void setWeeklyTrend(List<DailyConsistencyDto> weeklyTrend) {
        this.weeklyTrend = weeklyTrend;
    }

    public int getCaloriesTarget() {
        return caloriesTarget;
    }

    public void setCaloriesTarget(int caloriesTarget) {
        this.caloriesTarget = caloriesTarget;
    }

    public int getCaloriesConsumed() {
        return caloriesConsumed;
    }

    public void setCaloriesConsumed(int caloriesConsumed) {
        this.caloriesConsumed = caloriesConsumed;
    }

    public String getActiveTime() {
        return activeTime;
    }

    public void setActiveTime(String activeTime) {
        this.activeTime = activeTime;
    }

    public Long getTrainerId() {
        return trainerId;
    }

    public void setTrainerId(Long trainerId) {
        this.trainerId = trainerId;
    }

    public String getTrainerName() {
        return trainerName;
    }

    public void setTrainerName(String trainerName) {
        this.trainerName = trainerName;
    }

    public String getTrainerAvatar() {
        return trainerAvatar;
    }

    public void setTrainerAvatar(String trainerAvatar) {
        this.trainerAvatar = trainerAvatar;
    }

    public String getTrainerEmail() {
        return trainerEmail;
    }

    public void setTrainerEmail(String trainerEmail) {
        this.trainerEmail = trainerEmail;
    }

    public String getTrainerBio() {
        return trainerBio;
    }

    public void setTrainerBio(String trainerBio) {
        this.trainerBio = trainerBio;
    }
}
