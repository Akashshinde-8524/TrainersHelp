package com.trainershelp.dto.response;

import java.time.LocalDateTime;

public class BmrResultDto {
    private Double bmrValue;
    private Integer caloriesAtRest;
    private Double heightCm;
    private Double weightKg;
    private Integer age;
    private String gender;
    private String formulaUsed;
    private LocalDateTime calculatedAt;
    private String explanation;

    public BmrResultDto() {
    }

    public BmrResultDto(Double bmrValue, Integer caloriesAtRest, Double heightCm, Double weightKg,
                        Integer age, String gender, LocalDateTime calculatedAt) {
        this.bmrValue = bmrValue;
        this.caloriesAtRest = caloriesAtRest;
        this.heightCm = heightCm;
        this.weightKg = weightKg;
        this.age = age;
        this.gender = gender;
        this.formulaUsed = "Mifflin-St Jeor";
        this.calculatedAt = calculatedAt != null ? calculatedAt : LocalDateTime.now();
        this.explanation = "Basal Metabolic Rate (BMR) represents the minimum number of calories your body burns in 24 hours at complete rest to sustain vital functions like breathing and circulation.";
    }

    public Double getBmrValue() {
        return bmrValue;
    }

    public void setBmrValue(Double bmrValue) {
        this.bmrValue = bmrValue;
    }

    public Integer getCaloriesAtRest() {
        return caloriesAtRest;
    }

    public void setCaloriesAtRest(Integer caloriesAtRest) {
        this.caloriesAtRest = caloriesAtRest;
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

    public String getFormulaUsed() {
        return formulaUsed;
    }

    public void setFormulaUsed(String formulaUsed) {
        this.formulaUsed = formulaUsed;
    }

    public LocalDateTime getCalculatedAt() {
        return calculatedAt;
    }

    public void setCalculatedAt(LocalDateTime calculatedAt) {
        this.calculatedAt = calculatedAt;
    }

    public String getExplanation() {
        return explanation;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
    }
}
