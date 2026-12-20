package com.trainershelp.controller;

import com.trainershelp.dto.request.BmiCalculationRequest;
import com.trainershelp.dto.request.BmrCalculationRequest;
import com.trainershelp.dto.request.TdeeCalculationRequest;
import com.trainershelp.dto.response.*;
import com.trainershelp.security.CustomUserDetails;
import com.trainershelp.service.FitnessCalculatorService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/client/calculators")
@PreAuthorize("hasRole('CLIENT')")
public class FitnessCalculatorController {

    private final FitnessCalculatorService calculatorService;

    public FitnessCalculatorController(FitnessCalculatorService calculatorService) {
        this.calculatorService = calculatorService;
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<CalculatorProfileDto>> getCalculatorProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        CalculatorProfileDto profile = calculatorService.getCalculatorProfile(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @PostMapping("/bmi")
    public ResponseEntity<ApiResponse<BmiResultDto>> calculateBmi(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody BmiCalculationRequest request) {
        BmiResultDto result = calculatorService.calculateBmi(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("BMI calculated successfully", result));
    }

    @PostMapping("/bmr")
    public ResponseEntity<ApiResponse<BmrResultDto>> calculateBmr(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody BmrCalculationRequest request) {
        BmrResultDto result = calculatorService.calculateBmr(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("BMR calculated successfully", result));
    }

    @PostMapping("/tdee")
    public ResponseEntity<ApiResponse<TdeeResultDto>> calculateTdee(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody TdeeCalculationRequest request) {
        TdeeResultDto result = calculatorService.calculateTdee(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("TDEE calculated successfully", result));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<CalculationHistoryDto>>> getHistory(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false, defaultValue = "ALL") String type) {
        List<CalculationHistoryDto> history = calculatorService.getCalculationHistory(userDetails.getId(), type);
        return ResponseEntity.ok(ApiResponse.success(history));
    }

    @DeleteMapping("/history/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteHistoryEntry(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id) {
        calculatorService.deleteHistoryEntry(userDetails.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Calculation history entry removed", null));
    }

    @DeleteMapping("/history")
    public ResponseEntity<ApiResponse<Void>> clearHistory(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        calculatorService.clearHistory(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success("Calculation history cleared", null));
    }
}
