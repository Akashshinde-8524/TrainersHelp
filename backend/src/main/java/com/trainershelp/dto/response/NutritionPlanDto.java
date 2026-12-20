package com.trainershelp.dto.response;

import java.time.LocalDateTime;

public class NutritionPlanDto {
    private Long id;
    private Long clientId;
    private Long trainerId;
    private String trainerName;
    private Integer dailyCalories;
    private Integer proteinGrams;
    private Integer carbsGrams;
    private Integer fatGrams;

    // Consumed today stats (sample tracked macros)
    private Integer caloriesConsumed;
    private Integer proteinConsumed;
    private Integer carbsConsumed;
    private Integer fatConsumed;

    private String planTitle;
    private String guidelines;
    private String mealsJson;

    private LocalDateTime updatedAt;

    public NutritionPlanDto() {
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

    public Integer getDailyCalories() {
        return dailyCalories;
    }

    public void setDailyCalories(Integer dailyCalories) {
        this.dailyCalories = dailyCalories;
    }

    public Integer getProteinGrams() {
        return proteinGrams;
    }

    public void setProteinGrams(Integer proteinGrams) {
        this.proteinGrams = proteinGrams;
    }

    public Integer getCarbsGrams() {
        return carbsGrams;
    }

    public void setCarbsGrams(Integer carbsGrams) {
        this.carbsGrams = carbsGrams;
    }

    public Integer getFatGrams() {
        return fatGrams;
    }

    public void setFatGrams(Integer fatGrams) {
        this.fatGrams = fatGrams;
    }

    public Integer getCaloriesConsumed() {
        return caloriesConsumed;
    }

    public void setCaloriesConsumed(Integer caloriesConsumed) {
        this.caloriesConsumed = caloriesConsumed;
    }

    public Integer getProteinConsumed() {
        return proteinConsumed;
    }

    public void setProteinConsumed(Integer proteinConsumed) {
        this.proteinConsumed = proteinConsumed;
    }

    public Integer getCarbsConsumed() {
        return carbsConsumed;
    }

    public void setCarbsConsumed(Integer carbsConsumed) {
        this.carbsConsumed = carbsConsumed;
    }

    public Integer getFatConsumed() {
        return fatConsumed;
    }

    public void setFatConsumed(Integer fatConsumed) {
        this.fatConsumed = fatConsumed;
    }

    public String getPlanTitle() {
        return planTitle;
    }

    public void setPlanTitle(String planTitle) {
        this.planTitle = planTitle;
    }

    public String getGuidelines() {
        return guidelines;
    }

    public void setGuidelines(String guidelines) {
        this.guidelines = guidelines;
    }

    public String getMealsJson() {
        return mealsJson;
    }

    public void setMealsJson(String mealsJson) {
        this.mealsJson = mealsJson;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
