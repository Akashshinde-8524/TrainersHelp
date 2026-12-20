package com.trainershelp.dto.response;

import java.time.LocalDateTime;

public class TdeeResultDto {
    private Double bmrValue;
    private String activityLevel;
    private Double activityMultiplier;
    private Double tdeeValue;
    private Integer maintenanceCalories;

    // Configurable targets (moderate, non-aggressive targets)
    private Integer mildLossCalories;      // -250 kcal/day (~0.25 kg/wk)
    private Integer moderateLossCalories;  // -500 kcal/day (~0.5 kg/wk)
    private Integer mildGainCalories;      // +250 kcal/day (~0.25 kg/wk)
    private Integer moderateGainCalories;  // +500 kcal/day (~0.5 kg/wk)

    private LocalDateTime calculatedAt;
    private String safetyNotice;

    public TdeeResultDto() {
    }

    public TdeeResultDto(Double bmrValue, String activityLevel, Double activityMultiplier,
                         Double tdeeValue, Integer maintenanceCalories, LocalDateTime calculatedAt) {
        this.bmrValue = bmrValue;
        this.activityLevel = activityLevel;
        this.activityMultiplier = activityMultiplier;
        this.tdeeValue = tdeeValue;
        this.maintenanceCalories = maintenanceCalories;
        this.mildLossCalories = Math.max(1200, maintenanceCalories - 250);
        this.moderateLossCalories = Math.max(1200, maintenanceCalories - 500);
        this.mildGainCalories = maintenanceCalories + 250;
        this.moderateGainCalories = maintenanceCalories + 500;
        this.calculatedAt = calculatedAt != null ? calculatedAt : LocalDateTime.now();
        this.safetyNotice = "Calorie targets are balanced and sustainable. Aggressive calorie deficits (< 1200 kcal/day or > 750 kcal reduction) can suppress metabolic adaptation and cause muscle loss.";
    }

    public Double getBmrValue() {
        return bmrValue;
    }

    public void setBmrValue(Double bmrValue) {
        this.bmrValue = bmrValue;
    }

    public String getActivityLevel() {
        return activityLevel;
    }

    public void setActivityLevel(String activityLevel) {
        this.activityLevel = activityLevel;
    }

    public Double getActivityMultiplier() {
        return activityMultiplier;
    }

    public void setActivityMultiplier(Double activityMultiplier) {
        this.activityMultiplier = activityMultiplier;
    }

    public Double getTdeeValue() {
        return tdeeValue;
    }

    public void setTdeeValue(Double tdeeValue) {
        this.tdeeValue = tdeeValue;
    }

    public Integer getMaintenanceCalories() {
        return maintenanceCalories;
    }

    public void setMaintenanceCalories(Integer maintenanceCalories) {
        this.maintenanceCalories = maintenanceCalories;
    }

    public Integer getMildLossCalories() {
        return mildLossCalories;
    }

    public void setMildLossCalories(Integer mildLossCalories) {
        this.mildLossCalories = mildLossCalories;
    }

    public Integer getModerateLossCalories() {
        return moderateLossCalories;
    }

    public void setModerateLossCalories(Integer moderateLossCalories) {
        this.moderateLossCalories = moderateLossCalories;
    }

    public Integer getMildGainCalories() {
        return mildGainCalories;
    }

    public void setMildGainCalories(Integer mildGainCalories) {
        this.mildGainCalories = mildGainCalories;
    }

    public Integer getModerateGainCalories() {
        return moderateGainCalories;
    }

    public void setModerateGainCalories(Integer moderateGainCalories) {
        this.moderateGainCalories = moderateGainCalories;
    }

    public LocalDateTime getCalculatedAt() {
        return calculatedAt;
    }

    public void setCalculatedAt(LocalDateTime calculatedAt) {
        this.calculatedAt = calculatedAt;
    }

    public String getSafetyNotice() {
        return safetyNotice;
    }

    public void setSafetyNotice(String safetyNotice) {
        this.safetyNotice = safetyNotice;
    }
}
