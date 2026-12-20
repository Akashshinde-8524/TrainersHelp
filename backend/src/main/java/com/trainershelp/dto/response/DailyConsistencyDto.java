package com.trainershelp.dto.response;

import java.time.LocalDate;

public class DailyConsistencyDto {
    private LocalDate date;
    private String dayOfWeek; // Mon, Tue, etc.
    private int tasksDue;
    private int tasksCompleted;
    private double consistencyPercentage;

    public DailyConsistencyDto() {
    }

    public DailyConsistencyDto(LocalDate date, String dayOfWeek, int tasksDue, int tasksCompleted, double consistencyPercentage) {
        this.date = date;
        this.dayOfWeek = dayOfWeek;
        this.tasksDue = tasksDue;
        this.tasksCompleted = tasksCompleted;
        this.consistencyPercentage = consistencyPercentage;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public String getDayOfWeek() {
        return dayOfWeek;
    }

    public void setDayOfWeek(String dayOfWeek) {
        this.dayOfWeek = dayOfWeek;
    }

    public int getTasksDue() {
        return tasksDue;
    }

    public void setTasksDue(int tasksDue) {
        this.tasksDue = tasksDue;
    }

    public int getTasksCompleted() {
        return tasksCompleted;
    }

    public void setTasksCompleted(int tasksCompleted) {
        this.tasksCompleted = tasksCompleted;
    }

    public double getConsistencyPercentage() {
        return consistencyPercentage;
    }

    public void setConsistencyPercentage(double consistencyPercentage) {
        this.consistencyPercentage = consistencyPercentage;
    }
}
