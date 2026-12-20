package com.trainershelp.controller;

import com.trainershelp.dto.response.ApiResponse;
import com.trainershelp.dto.response.RecipeDto;
import com.trainershelp.service.RecipeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recipes")
public class RecipeController {

    private final RecipeService recipeService;

    public RecipeController(RecipeService recipeService) {
        this.recipeService = recipeService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<RecipeDto>>> getRecipes(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search) {
        List<RecipeDto> recipes = recipeService.getRecipes(category, search);
        return ResponseEntity.ok(ApiResponse.success(recipes));
    }

    @GetMapping("/{recipeId}")
    public ResponseEntity<ApiResponse<RecipeDto>> getRecipeById(@PathVariable Long recipeId) {
        RecipeDto recipe = recipeService.getRecipeById(recipeId);
        return ResponseEntity.ok(ApiResponse.success(recipe));
    }
}
