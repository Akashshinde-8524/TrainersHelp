package com.trainershelp.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public class CreateMealLogRequest {

    private LocalDate logDate;

    @NotBlank(message = "Meal type is required (e.g. BREAKFAST, LUNCH, DINNER, SNACK)")
    @Size(max = 30, message = "Meal type must not exceed 30 characters")
    private String mealType;

    @NotBlank(message = "Meal name is required")
    @Size(max = 150, message = "Meal name must not exceed 150 characters")
    private String name;

    @NotNull(message = "Calories count is required")
    @Min(value = 0, message = "Calories must be 0 or greater")
    @Max(value = 10000, message = "Calories must not exceed 10000")
    private Integer calories;

    @Min(value = 0, message = "Protein must be 0g or greater")
    @Max(value = 1000, message = "Protein must not exceed 1000g")
    private Integer proteinGrams = 0;

    @Min(value = 0, message = "Carbs must be 0g or greater")
    @Max(value = 1000, message = "Carbs must not exceed 1000g")
    private Integer carbsGrams = 0;

    @Min(value = 0, message = "Fat must be 0g or greater")
    @Max(value = 1000, message = "Fat must not exceed 1000g")
    private Integer fatGrams = 0;

    @Size(max = 30, message = "Scheduled time must not exceed 30 characters")
    private String scheduledTime;

    @Size(max = 2000, message = "Food items must not exceed 2000 characters")
    private String foodItems;

    @Size(max = 1000, message = "Image URL must not exceed 1000 characters")
    private String imageUrl;

    public CreateMealLogRequest() {
    }

    public LocalDate getLogDate() {
        return logDate;
    }

    public void setLogDate(LocalDate logDate) {
        this.logDate = logDate;
    }

    public String getMealType() {
        return mealType;
    }

    public void setMealType(String mealType) {
        this.mealType = mealType;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getCalories() {
        return calories;
    }

    public void setCalories(Integer calories) {
        this.calories = calories;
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

    public String getScheduledTime() {
        return scheduledTime;
    }

    public void setScheduledTime(String scheduledTime) {
        this.scheduledTime = scheduledTime;
    }

    public String getFoodItems() {
        return foodItems;
    }

    public void setFoodItems(String foodItems) {
        this.foodItems = foodItems;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
}
