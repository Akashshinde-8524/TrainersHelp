package com.trainershelp.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class UpdateNutritionPlanRequest {

    @NotNull(message = "Daily calories target is required")
    @Min(value = 800, message = "Calories must be at least 800")
    @Max(value = 10000, message = "Calories must not exceed 10000")
    private Integer dailyCalories;

    @NotNull(message = "Protein target is required")
    @Min(value = 20, message = "Protein must be at least 20g")
    @Max(value = 1000, message = "Protein must not exceed 1000g")
    private Integer proteinGrams;

    @NotNull(message = "Carbs target is required")
    @Min(value = 20, message = "Carbohydrates must be at least 20g")
    @Max(value = 1500, message = "Carbohydrates must not exceed 1500g")
    private Integer carbsGrams;

    @NotNull(message = "Fat target is required")
    @Min(value = 10, message = "Fat must be at least 10g")
    @Max(value = 500, message = "Fat must not exceed 500g")
    private Integer fatGrams;

    @Size(max = 150, message = "Plan title must not exceed 150 characters")
    private String planTitle;

    @Size(max = 5000, message = "Guidelines must not exceed 5000 characters")
    private String guidelines;

    @Size(max = 50000, message = "Meals schedule payload is too large")
    private String mealsJson;

    public UpdateNutritionPlanRequest() {
    }

    public UpdateNutritionPlanRequest(Integer dailyCalories, Integer proteinGrams, Integer carbsGrams, Integer fatGrams) {
        this.dailyCalories = dailyCalories;
        this.proteinGrams = proteinGrams;
        this.carbsGrams = carbsGrams;
        this.fatGrams = fatGrams;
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
}
