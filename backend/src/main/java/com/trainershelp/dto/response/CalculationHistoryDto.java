package com.trainershelp.dto.response;

import java.time.LocalDateTime;

public class CalculationHistoryDto {
    private Long id;
    private String calculatorType;
    private Double resultValue;
    private String resultCategory;
    private String inputsSummary;
    private String detailsJson;
    private LocalDateTime calculatedAt;

    public CalculationHistoryDto() {
    }

    public CalculationHistoryDto(Long id, String calculatorType, Double resultValue, String resultCategory,
                                 String inputsSummary, String detailsJson, LocalDateTime calculatedAt) {
        this.id = id;
        this.calculatorType = calculatorType;
        this.resultValue = resultValue;
        this.resultCategory = resultCategory;
        this.inputsSummary = inputsSummary;
        this.detailsJson = detailsJson;
        this.calculatedAt = calculatedAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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
