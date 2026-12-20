package com.trainershelp.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.trainershelp.dto.response.RecipeDto;
import com.trainershelp.entity.Recipe;
import com.trainershelp.entity.RecipeCategory;
import com.trainershelp.exception.ResourceNotFoundException;
import com.trainershelp.repository.RecipeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RecipeService {

    private final RecipeRepository recipeRepository;
    private final ObjectMapper objectMapper;

    public RecipeService(RecipeRepository recipeRepository, ObjectMapper objectMapper) {
        this.recipeRepository = recipeRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<RecipeDto> getRecipes(String category, String search) {
        List<Recipe> recipes;

        if (search != null && !search.trim().isBlank()) {
            recipes = recipeRepository.searchRecipes(search.trim());
        } else if (category != null && !category.equalsIgnoreCase("ALL")) {
            try {
                RecipeCategory cat = RecipeCategory.valueOf(category.toUpperCase().trim());
                recipes = recipeRepository.findByCategory(cat);
            } catch (IllegalArgumentException e) {
                recipes = recipeRepository.findAll();
            }
        } else {
            recipes = recipeRepository.findAll();
        }

        return recipes.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public RecipeDto getRecipeById(Long id) {
        Recipe recipe = recipeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Recipe not found with id: " + id));
        return mapToDto(recipe);
    }

    private RecipeDto mapToDto(Recipe recipe) {
        RecipeDto dto = new RecipeDto();
        dto.setId(recipe.getId());
        dto.setTitle(recipe.getTitle());
        dto.setDescription(recipe.getDescription());
        dto.setImageUrl(recipe.getImageUrl());
        dto.setCalories(recipe.getCalories());
        dto.setProteinGrams(recipe.getProteinGrams());
        dto.setCarbsGrams(recipe.getCarbsGrams());
        dto.setFatGrams(recipe.getFatGrams());
        dto.setCategory(recipe.getCategory());
        dto.setPrepTimeMinutes(recipe.getPrepTimeMinutes());

        try {
            if (recipe.getIngredientsJson() != null) {
                dto.setIngredients(objectMapper.readValue(recipe.getIngredientsJson(), new TypeReference<List<String>>() {}));
            } else {
                dto.setIngredients(new ArrayList<>());
            }
        } catch (Exception e) {
            dto.setIngredients(List.of("Fresh healthy ingredients"));
        }

        try {
            if (recipe.getInstructionsJson() != null) {
                dto.setInstructions(objectMapper.readValue(recipe.getInstructionsJson(), new TypeReference<List<String>>() {}));
            } else {
                dto.setInstructions(new ArrayList<>());
            }
        } catch (Exception e) {
            dto.setInstructions(List.of("Prepare ingredients and enjoy your nutritious meal."));
        }

        return dto;
    }
}
