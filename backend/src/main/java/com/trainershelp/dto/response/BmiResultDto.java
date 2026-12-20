package com.trainershelp.dto.response;

import java.time.LocalDateTime;

public class BmiResultDto {
    private Double bmiValue;
    private String category;
    private Double heightCm;
    private Double weightKg;
    private Double healthyWeightMinKg;
    private Double healthyWeightMaxKg;
    private LocalDateTime calculatedAt;
    private String muscleVsFatDisclaimer;
    private String ageDisclaimer;

    public BmiResultDto() {
    }

    public BmiResultDto(Double bmiValue, String category, Double heightCm, Double weightKg,
                        Double healthyWeightMinKg, Double healthyWeightMaxKg, LocalDateTime calculatedAt) {
        this.bmiValue = bmiValue;
        this.category = category;
        this.heightCm = heightCm;
        this.weightKg = weightKg;
        this.healthyWeightMinKg = healthyWeightMinKg;
        this.healthyWeightMaxKg = healthyWeightMaxKg;
        this.calculatedAt = calculatedAt != null ? calculatedAt : LocalDateTime.now();
        this.muscleVsFatDisclaimer = "BMI is a general screening metric based on total mass and does not distinguish between muscle mass and adipose fat tissue. Athletes with high muscle mass may be classified as overweight.";
        this.ageDisclaimer = "Standard adult BMI categories apply to individuals aged 18 and older. They should not be applied to children or teenagers whose growth curves require pediatric percentile charts.";
    }

    public Double getBmiValue() {
        return bmiValue;
    }

    public void setBmiValue(Double bmiValue) {
        this.bmiValue = bmiValue;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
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

    public Double getHealthyWeightMinKg() {
        return healthyWeightMinKg;
    }

    public void setHealthyWeightMinKg(Double healthyWeightMinKg) {
        this.healthyWeightMinKg = healthyWeightMinKg;
    }

    public Double getHealthyWeightMaxKg() {
        return healthyWeightMaxKg;
    }

    public void setHealthyWeightMaxKg(Double healthyWeightMaxKg) {
        this.healthyWeightMaxKg = healthyWeightMaxKg;
    }

    public LocalDateTime getCalculatedAt() {
        return calculatedAt;
    }

    public void setCalculatedAt(LocalDateTime calculatedAt) {
        this.calculatedAt = calculatedAt;
    }

    public String getMuscleVsFatDisclaimer() {
        return muscleVsFatDisclaimer;
    }

    public void setMuscleVsFatDisclaimer(String muscleVsFatDisclaimer) {
        this.muscleVsFatDisclaimer = muscleVsFatDisclaimer;
    }

    public String getAgeDisclaimer() {
        return ageDisclaimer;
    }

    public void setAgeDisclaimer(String ageDisclaimer) {
        this.ageDisclaimer = ageDisclaimer;
    }
}
