package com.trainershelp.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "trainer_profiles")
public class TrainerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(length = 255)
    private String education;

    @Column(name = "experience_years")
    private Integer experienceYears = 0;

    @Column(length = 500)
    private String specializations; // e.g., "Weight Loss, Muscle Gain, HIIT, Strength"

    @Column(name = "session_fee_single", precision = 10, scale = 2)
    private BigDecimal sessionFeeSingle = BigDecimal.valueOf(500.00);

    @Column(name = "session_fee_monthly", precision = 10, scale = 2)
    private BigDecimal sessionFeeMonthly = BigDecimal.valueOf(5000.00);

    // Stored JSON of multiple custom session plans: [{ id, name, price, billingPeriod, features: [] }]
    @Column(name = "session_plans_json", columnDefinition = "MEDIUMTEXT")
    private String sessionPlansJson;

    // Stored JSON of previous client transformations: [{ id, clientName, beforeImageUrl, afterImageUrl, achievement, duration, story }]
    @Column(name = "transformations_json", columnDefinition = "MEDIUMTEXT")
    private String transformationsJson;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public TrainerProfile() {
    }

    public TrainerProfile(User user, String bio, String education, Integer experienceYears,
                          String specializations, BigDecimal sessionFeeSingle, BigDecimal sessionFeeMonthly) {
        this.user = user;
        this.bio = bio;
        this.education = education;
        this.experienceYears = experienceYears;
        this.specializations = specializations;
        this.sessionFeeSingle = sessionFeeSingle;
        this.sessionFeeMonthly = sessionFeeMonthly;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
