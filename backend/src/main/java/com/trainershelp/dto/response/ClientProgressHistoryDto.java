package com.trainershelp.dto.response;

import java.util.List;

public class ClientProgressHistoryDto {
    private int consistencyPercentage;
    private int totalCompleted;
    private int totalDue;
    private int totalMissed;
    private List<DailyConsistencyDto> trendData;
    private List<DayHistoryDto> daysHistory;

    public ClientProgressHistoryDto() {
    }

    public int getConsistencyPercentage() {
        return consistencyPercentage;
    }

    public void setConsistencyPercentage(int consistencyPercentage) {
        this.consistencyPercentage = consistencyPercentage;
    }

    public int getTotalCompleted() {
        return totalCompleted;
    }

    public void setTotalCompleted(int totalCompleted) {
        this.totalCompleted = totalCompleted;
    }

    public int getTotalDue() {
        return totalDue;
    }

    public void setTotalDue(int totalDue) {
        this.totalDue = totalDue;
    }

    public int getTotalMissed() {
        return totalMissed;
    }

    public void setTotalMissed(int totalMissed) {
        this.totalMissed = totalMissed;
    }

    public List<DailyConsistencyDto> getTrendData() {
        return trendData;
    }

    public void setTrendData(List<DailyConsistencyDto> trendData) {
        this.trendData = trendData;
    }

    public List<DayHistoryDto> getDaysHistory() {
        return daysHistory;
    }

    public void setDaysHistory(List<DayHistoryDto> daysHistory) {
        this.daysHistory = daysHistory;
    }
}
