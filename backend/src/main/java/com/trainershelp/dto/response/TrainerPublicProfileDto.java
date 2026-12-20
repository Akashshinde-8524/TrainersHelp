package com.trainershelp.dto.response;

import java.math.BigDecimal;

public class TrainerPublicProfileDto {

    private Long id;
    private String fullName;
    private String email;
    private String avatarUrl;
    private String bio;
    private String education;
    private Integer experienceYears;
    private String specializations;
    private BigDecimal sessionFeeSingle;
    private BigDecimal sessionFeeMonthly;
    private String sessionPlansJson;
    private String transformationsJson;
    private Double rating;
    private Integer reviewCount;
    private Integer activeClientsCount;
    private Boolean isConnected;

    public TrainerPublicProfileDto() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getAvatarUrl() {
        return avatarUrl;
    }

    public void setAvatarUrl(String avatarUrl) {
        this.avatarUrl = avatarUrl;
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

    public Double getRating() {
        return rating;
    }

    public void setRating(Double rating) {
        this.rating = rating;
    }

    public Integer getReviewCount() {
        return reviewCount;
    }

    public void setReviewCount(Integer reviewCount) {
        this.reviewCount = reviewCount;
    }

    public Integer getActiveClientsCount() {
        return activeClientsCount;
    }

    public void setActiveClientsCount(Integer activeClientsCount) {
        this.activeClientsCount = activeClientsCount;
    }

    public Boolean getIsConnected() {
        return isConnected;
    }

    public void setIsConnected(Boolean connected) {
        isConnected = connected;
    }
}
