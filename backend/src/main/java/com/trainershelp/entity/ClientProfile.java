package com.trainershelp.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "client_profiles")
public class ClientProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(length = 20)
    private String phone;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @Column(name = "fitness_goal", length = 100)
    private String fitnessGoal = "Consistency & Strength";

    @Column(name = "height_cm")
    private Double heightCm = 175.0;

    @Column(name = "weight_kg")
    private Double weightKg = 74.0;

    @Column(name = "gender", length = 10)
    private String gender = "MALE";

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public ClientProfile() {
    }

    public ClientProfile(User user, String phone, LocalDate dateOfBirth, String fitnessGoal) {
        this.user = user;
        this.phone = phone;
        this.dateOfBirth = dateOfBirth;
        this.fitnessGoal = fitnessGoal;
        this.heightCm = 175.0;
        this.weightKg = 74.0;
        this.gender = "MALE";
        this.createdAt = LocalDateTime.now();
    }

    public ClientProfile(User user, String phone, LocalDate dateOfBirth, String fitnessGoal, Double heightCm, Double weightKg, String gender) {
        this.user = user;
        this.phone = phone;
        this.dateOfBirth = dateOfBirth;
        this.fitnessGoal = fitnessGoal;
        this.heightCm = heightCm;
        this.weightKg = weightKg;
        this.gender = gender;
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

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public void setDateOfBirth(LocalDate dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }

    public String getFitnessGoal() {
        return fitnessGoal;
    }

    public void setFitnessGoal(String fitnessGoal) {
        this.fitnessGoal = fitnessGoal;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public Double getHeightCm() {
        return heightCm != null ? heightCm : 175.0;
    }

    public void setHeightCm(Double heightCm) {
        this.heightCm = heightCm;
    }

    public Double getWeightKg() {
        return weightKg != null ? weightKg : 74.0;
    }

    public void setWeightKg(Double weightKg) {
        this.weightKg = weightKg;
    }

    public String getGender() {
        return gender != null ? gender : "MALE";
    }

    public void setGender(String gender) {
        this.gender = gender;
    }
}
