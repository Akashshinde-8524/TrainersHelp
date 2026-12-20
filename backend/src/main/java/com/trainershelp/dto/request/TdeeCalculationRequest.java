package com.trainershelp.dto.request;

import jakarta.validation.constraints.*;

public class TdeeCalculationRequest {

    @NotNull(message = "Height is required")
    @DecimalMin(value = "50.0", message = "Height must be at least 50 cm")
    @DecimalMax(value = "300.0", message = "Height cannot exceed 300 cm")
    private Double heightCm;

    @NotNull(message = "Weight is required")
    @DecimalMin(value = "20.0", message = "Weight must be at least 20 kg")
    @DecimalMax(value = "500.0", message = "Weight cannot exceed 500 kg")
    private Double weightKg;

    @NotNull(message = "Age is required")
    @Min(value = 1, message = "Age must be at least 1")
    @Max(value = 125, message = "Age cannot exceed 125")
    private Integer age;

    @NotBlank(message = "Gender is required (MALE or FEMALE)")
    private String gender;

    @NotBlank(message = "Activity level is required")
    private String activityLevel; // SEDENTARY, LIGHT, MODERATE, VERY_ACTIVE, EXTRA_ACTIVE

    public TdeeCalculationRequest() {
    }

    public TdeeCalculationRequest(Double heightCm, Double weightKg, Integer age, String gender, String activityLevel) {
        this.heightCm = heightCm;
        this.weightKg = weightKg;
        this.age = age;
        this.gender = gender;
        this.activityLevel = activityLevel;
    }

    public Double getHeightCm() {
        return heightCm;
    }

    public void setHeightCm(Double heightCm) {
        this.heightCm = heightCm;
    }

    public Double getWeightKg() {
        return weightKg;
    }

    public void setWeightKg(Double weightKg) {
        this.weightKg = weightKg;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getActivityLevel() {
        return activityLevel;
    }

    public void setActivityLevel(String activityLevel) {
        this.activityLevel = activityLevel;
    }
}
