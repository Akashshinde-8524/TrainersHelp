package com.trainershelp.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "calculation_history")
public class CalculationHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "calculator_type", nullable = false, length = 30)
    private String calculatorType; // "BMI", "BMR", "TDEE"

    @Column(name = "result_value", nullable = false)
    private Double resultValue;

    @Column(name = "result_category", length = 60)
    private String resultCategory;

    @Column(name = "inputs_summary", columnDefinition = "TEXT")
    private String inputsSummary;

    @Column(name = "details_json", columnDefinition = "TEXT")
    private String detailsJson;

    @Column(name = "calculated_at", nullable = false)
    private LocalDateTime calculatedAt = LocalDateTime.now();

    public CalculationHistory() {
    }

    public CalculationHistory(User user, String calculatorType, Double resultValue, String resultCategory,
                              String inputsSummary, String detailsJson, LocalDateTime calculatedAt) {
        this.user = user;
        this.calculatorType = calculatorType;
        this.resultValue = resultValue;
        this.resultCategory = resultCategory;
        this.inputsSummary = inputsSummary;
        this.detailsJson = detailsJson;
        this.calculatedAt = calculatedAt != null ? calculatedAt : LocalDateTime.now();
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

    public String getCalculatorType() {
        return calculatorType;
    }

    public void setCalculatorType(String calculatorType) {
        this.calculatorType = calculatorType;
    }

    public Double getResultValue() {
        return resultValue;
    }

    public void setResultValue(Double resultValue) {
        this.resultValue = resultValue;
    }

    public String getResultCategory() {
        return resultCategory;
    }

    public void setResultCategory(String resultCategory) {
        this.resultCategory = resultCategory;
    }

    public String getInputsSummary() {
        return inputsSummary;
    }

    public void setInputsSummary(String inputsSummary) {
        this.inputsSummary = inputsSummary;
    }

    public String getDetailsJson() {
        return detailsJson;
    }

    public void setDetailsJson(String detailsJson) {
        this.detailsJson = detailsJson;
    }

    public LocalDateTime getCalculatedAt() {
        return calculatedAt;
    }

    public void setCalculatedAt(LocalDateTime calculatedAt) {
        this.calculatedAt = calculatedAt;
    }
}
