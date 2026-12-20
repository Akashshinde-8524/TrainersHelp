package com.trainershelp.dto.response;

import com.trainershelp.entity.Role;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class UserProfileResponse {

    private Long id;
    private String email;
    private String fullName;
    private Role role;
    private String avatarUrl;
    private LocalDateTime createdAt;

    // Trainer specific fields
    private String bio;
    private String education;
    private Integer experienceYears;
    private String specializations;
    private BigDecimal sessionFeeSingle;
    private BigDecimal sessionFeeMonthly;
    private String sessionPlansJson;
    private String transformationsJson;

    // Client specific fields
    private String phone;
    private String fitnessGoal;
    private Long connectedTrainerId;
    private String connectedTrainerName;

    public UserProfileResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public String getAvatarUrl() {
        return avatarUrl;
    }

    public void setAvatarUrl(String avatarUrl) {
        this.avatarUrl = avatarUrl;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public String getEducation() {
        return education;
    }

    public void setEducation(String education) {
        this.education = education;
    }

    public Integer getExperienceYears() {
        return experienceYears;
    }

    public void setExperienceYears(Integer experienceYears) {
        this.experienceYears = experienceYears;
    }

    public String getSpecializations() {
        return specializations;
    }

    public void setSpecializations(String specializations) {
        this.specializations = specializations;
    }

    public BigDecimal getSessionFeeSingle() {
        return sessionFeeSingle;
    }

    public void setSessionFeeSingle(BigDecimal sessionFeeSingle) {
        this.sessionFeeSingle = sessionFeeSingle;
    }

    public BigDecimal getSessionFeeMonthly() {
        return sessionFeeMonthly;
    }

    public void setSessionFeeMonthly(BigDecimal sessionFeeMonthly) {
        this.sessionFeeMonthly = sessionFeeMonthly;
    }

    public String getSessionPlansJson() {
        return sessionPlansJson;
    }

    public void setSessionPlansJson(String sessionPlansJson) {
        this.sessionPlansJson = sessionPlansJson;
    }

    public String getTransformationsJson() {
        return transformationsJson;
    }

    public void setTransformationsJson(String transformationsJson) {
        this.transformationsJson = transformationsJson;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getFitnessGoal() {
        return fitnessGoal;
    }

    public void setFitnessGoal(String fitnessGoal) {
        this.fitnessGoal = fitnessGoal;
    }

    public Long getConnectedTrainerId() {
        return connectedTrainerId;
    }

    public void setConnectedTrainerId(Long connectedTrainerId) {
        this.connectedTrainerId = connectedTrainerId;
    }

    public String getConnectedTrainerName() {
        return connectedTrainerName;
    }

    public void setConnectedTrainerName(String connectedTrainerName) {
        this.connectedTrainerName = connectedTrainerName;
    }
}
