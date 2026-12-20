package com.trainershelp.dto.response;

import java.time.LocalDate;
import java.util.List;

public class DayHistoryDto {
    private LocalDate date;
    private String dayOfWeek;
    private int tasksCompleted;
    private int tasksDue;
    private List<DailyTaskHistoryItemDto> tasks;

    public DayHistoryDto() {
    }

    public DayHistoryDto(LocalDate date, String dayOfWeek, int tasksCompleted, int tasksDue, List<DailyTaskHistoryItemDto> tasks) {
        this.date = date;
        this.dayOfWeek = dayOfWeek;
        this.tasksCompleted = tasksCompleted;
        this.tasksDue = tasksDue;
        this.tasks = tasks;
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

    public int getTasksCompleted() {
        return tasksCompleted;
    }

    public void setTasksCompleted(int tasksCompleted) {
        this.tasksCompleted = tasksCompleted;
    }

    public int getTasksDue() {
        return tasksDue;
    }

    public void setTasksDue(int tasksDue) {
        this.tasksDue = tasksDue;
    }

    public List<DailyTaskHistoryItemDto> getTasks() {
        return tasks;
    }

    public void setTasks(List<DailyTaskHistoryItemDto> tasks) {
        this.tasks = tasks;
    }
}
