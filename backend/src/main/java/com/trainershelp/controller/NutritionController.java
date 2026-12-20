package com.trainershelp.controller;

import com.trainershelp.dto.request.CreateMealLogRequest;
import com.trainershelp.dto.request.UpdateNutritionPlanRequest;
import com.trainershelp.dto.response.ApiResponse;
import com.trainershelp.dto.response.MealLogDto;
import com.trainershelp.dto.response.NutritionPlanDto;
import com.trainershelp.security.CustomUserDetails;
import com.trainershelp.service.NutritionService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/nutrition")
public class NutritionController {

    private final NutritionService nutritionService;

    public NutritionController(NutritionService nutritionService) {
        this.nutritionService = nutritionService;
    }

    @GetMapping("/plan")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<ApiResponse<NutritionPlanDto>> getMyPlan(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        NutritionPlanDto plan = nutritionService.getNutritionPlan(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(plan));
    }

    @GetMapping("/plan/client/{clientId}")
    public ResponseEntity<ApiResponse<NutritionPlanDto>> getClientPlan(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long clientId) {
        NutritionPlanDto plan = nutritionService.getClientNutritionPlanAuthorized(userDetails.getId(), clientId);
        return ResponseEntity.ok(ApiResponse.success(plan));
    }

    @PutMapping("/plan/client/{clientId}")
    @PreAuthorize("hasRole('TRAINER')")
    public ResponseEntity<ApiResponse<NutritionPlanDto>> updatePlan(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long clientId,
            @Valid @RequestBody UpdateNutritionPlanRequest request) {
        NutritionPlanDto updated = nutritionService.updateNutritionPlan(userDetails.getId(), clientId, request);
        return ResponseEntity.ok(ApiResponse.success("Nutrition targets updated successfully", updated));
    }

    @GetMapping("/meals")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<ApiResponse<List<MealLogDto>>> getMeals(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<MealLogDto> meals = nutritionService.getMealsForDate(userDetails.getId(), date);
        return ResponseEntity.ok(ApiResponse.success(meals));
    }

    @GetMapping("/meals/client/{clientId}")
    public ResponseEntity<ApiResponse<List<MealLogDto>>> getClientMeals(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long clientId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<MealLogDto> meals = nutritionService.getClientMealsForTrainer(userDetails.getId(), clientId, date);
        return ResponseEntity.ok(ApiResponse.success(meals));
    }

    @PostMapping("/meals/{mealId}/toggle")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<ApiResponse<MealLogDto>> toggleMeal(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long mealId) {
        MealLogDto updatedMeal = nutritionService.toggleMealCompletion(userDetails.getId(), mealId);
        return ResponseEntity.ok(ApiResponse.success("Meal status updated", updatedMeal));
    }

    @PostMapping("/meals")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<ApiResponse<MealLogDto>> createMeal(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody CreateMealLogRequest request) {
        MealLogDto meal = nutritionService.createMealLog(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Meal added successfully", meal));
    }

    @DeleteMapping("/meals/{mealId}")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<ApiResponse<Void>> deleteMeal(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long mealId) {
        nutritionService.deleteMealLog(userDetails.getId(), mealId);
        return ResponseEntity.ok(ApiResponse.success("Meal removed", null));
    }
}
