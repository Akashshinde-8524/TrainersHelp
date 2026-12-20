package com.trainershelp.dto.response;

import java.time.LocalDate;

public class CalculatorProfileDto {
    private String fullName;
    private Double heightCm;
    private Double weightKg;
    private LocalDate dateOfBirth;
    private Integer age;
    private String gender;
    private String fitnessGoal;

    public CalculatorProfileDto() {
    }

    public CalculatorProfileDto(String fullName, Double heightCm, Double weightKg,
                                LocalDate dateOfBirth, Integer age, String gender, String fitnessGoal) {
        this.fullName = fullName;
        this.heightCm = heightCm;
        this.weightKg = weightKg;
        this.dateOfBirth = dateOfBirth;
        this.age = age;
        this.gender = gender;
        this.fitnessGoal = fitnessGoal;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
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

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public void setDateOfBirth(LocalDate dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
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

    public String getFitnessGoal() {
        return fitnessGoal;
    }

    public void setFitnessGoal(String fitnessGoal) {
        this.fitnessGoal = fitnessGoal;
    }
}
