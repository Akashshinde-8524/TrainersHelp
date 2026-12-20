package com.trainershelp.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "recipes")
public class Recipe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(nullable = false)
    private Integer calories;

    @Column(name = "protein_g", nullable = false)
    private Integer proteinGrams;

    @Column(name = "carbs_g", nullable = false)
    private Integer carbsGrams;

    @Column(name = "fat_g", nullable = false)
    private Integer fatGrams;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private RecipeCategory category;

    @Column(name = "prep_time_minutes")
    private Integer prepTimeMinutes = 20;

    @Column(name = "ingredients_json", columnDefinition = "TEXT")
    private String ingredientsJson; // JSON array of ingredient strings

    @Column(name = "instructions_json", columnDefinition = "TEXT")
    private String instructionsJson; // JSON array of step strings

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Recipe() {
    }

    public Recipe(String title, String description, String imageUrl, Integer calories,
                  Integer proteinGrams, Integer carbsGrams, Integer fatGrams,
                  RecipeCategory category, Integer prepTimeMinutes,
                  String ingredientsJson, String instructionsJson) {
        this.title = title;
        this.description = description;
        this.imageUrl = imageUrl;
        this.calories = calories;
        this.proteinGrams = proteinGrams;
        this.carbsGrams = carbsGrams;
        this.fatGrams = fatGrams;
        this.category = category;
        this.prepTimeMinutes = prepTimeMinutes;
        this.ingredientsJson = ingredientsJson;
        this.instructionsJson = instructionsJson;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public Integer getCalories() {
        return calories;
    }

    public void setCalories(Integer calories) {
        this.calories = calories;
    }

    public Integer getProteinGrams() {
        return proteinGrams;
    }

    public void setProteinGrams(Integer proteinGrams) {
        this.proteinGrams = proteinGrams;
    }

    public Integer getCarbsGrams() {
        return carbsGrams;
    }

    public void setCarbsGrams(Integer carbsGrams) {
        this.carbsGrams = carbsGrams;
    }

    public Integer getFatGrams() {
        return fatGrams;
    }

    public void setFatGrams(Integer fatGrams) {
        this.fatGrams = fatGrams;
    }

    public RecipeCategory getCategory() {
        return category;
    }

    public void setCategory(RecipeCategory category) {
        this.category = category;
    }

    public Integer getPrepTimeMinutes() {
        return prepTimeMinutes;
    }

    public void setPrepTimeMinutes(Integer prepTimeMinutes) {
        this.prepTimeMinutes = prepTimeMinutes;
    }

    public String getIngredientsJson() {
        return ingredientsJson;
    }

    public void setIngredientsJson(String ingredientsJson) {
        this.ingredientsJson = ingredientsJson;
    }

    public String getInstructionsJson() {
        return instructionsJson;
    }

    public void setInstructionsJson(String instructionsJson) {
        this.instructionsJson = instructionsJson;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
