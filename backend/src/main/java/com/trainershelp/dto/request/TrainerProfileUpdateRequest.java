package com.trainershelp.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public class TrainerProfileUpdateRequest {

    @NotBlank(message = "Full name is required")
    @Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters")
    private String fullName;

    @Size(max = 1000, message = "Avatar URL must not exceed 1000 characters")
    private String avatarUrl;

    @Size(max = 2000, message = "Bio must not exceed 2000 characters")
    private String bio;

    @Size(max = 255, message = "Education must not exceed 255 characters")
    private String education;

    @Min(value = 0, message = "Experience years cannot be negative")
    @Max(value = 80, message = "Experience years cannot exceed 80")
    private Integer experienceYears;

    @Size(max = 500, message = "Specializations must not exceed 500 characters")
    private String specializations;

    @DecimalMin(value = "0.00", message = "Single session fee cannot be negative")
    @DecimalMax(value = "1000000.00", message = "Single session fee is too large")
    private BigDecimal sessionFeeSingle;

    @DecimalMin(value = "0.00", message = "Monthly fee cannot be negative")
    @DecimalMax(value = "1000000.00", message = "Monthly fee is too large")
    private BigDecimal sessionFeeMonthly;

    // JSON string representation of session plans
    @Size(max = 30000, message = "Session plans payload is too large")
    private String sessionPlansJson;

    // JSON string representation of client transformations
    @Size(max = 50000, message = "Transformations payload is too large")
    private String transformationsJson;

    public TrainerProfileUpdateRequest() {
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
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
}
