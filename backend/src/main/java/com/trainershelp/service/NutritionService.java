package com.trainershelp.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.trainershelp.dto.request.CreateMealLogRequest;
import com.trainershelp.dto.request.UpdateNutritionPlanRequest;
import com.trainershelp.dto.response.MealLogDto;
import com.trainershelp.dto.response.NutritionPlanDto;
import com.trainershelp.entity.MealLog;
import com.trainershelp.entity.NutritionPlan;
import com.trainershelp.entity.User;
import com.trainershelp.exception.BadRequestException;
import com.trainershelp.exception.ResourceNotFoundException;
import com.trainershelp.exception.UnauthorizedAccessException;
import com.trainershelp.repository.MealLogRepository;
import com.trainershelp.repository.NutritionPlanRepository;
import com.trainershelp.repository.TrainerClientRelationRepository;
import com.trainershelp.repository.UserRepository;
import com.trainershelp.util.UrlValidationUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class NutritionService {

    private static final Logger log = LoggerFactory.getLogger(NutritionService.class);

    private final NutritionPlanRepository nutritionPlanRepository;
    private final MealLogRepository mealLogRepository;
    private final UserRepository userRepository;
    private final TrainerClientRelationRepository relationRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public NutritionService(NutritionPlanRepository nutritionPlanRepository,
                            MealLogRepository mealLogRepository,
                            UserRepository userRepository,
                            TrainerClientRelationRepository relationRepository) {
        this.nutritionPlanRepository = nutritionPlanRepository;
        this.mealLogRepository = mealLogRepository;
        this.userRepository = userRepository;
        this.relationRepository = relationRepository;
    }

    @Transactional
    public NutritionPlanDto getClientNutritionPlanAuthorized(Long requestingUserId, Long clientId) {
        if (!requestingUserId.equals(clientId)) {
            boolean isTrainerConnected = relationRepository.existsByTrainerIdAndClientIdAndStatus(requestingUserId, clientId, "ACTIVE");
            if (!isTrainerConnected) {
                throw new UnauthorizedAccessException("Not authorized to view this client's nutrition plan");
            }
        }
        return getNutritionPlan(clientId);
    }

    @Transactional
    public NutritionPlanDto getNutritionPlan(Long clientId) {
        User client = userRepository.findById(clientId)
                .orElseThrow(() -> new ResourceNotFoundException("Client not found"));

        NutritionPlan plan = nutritionPlanRepository.findByClientId(clientId)
                .orElseGet(() -> {
                    NutritionPlan defaultPlan = new NutritionPlan(client, null, 2400, 160, 250, 80);
                    return nutritionPlanRepository.save(defaultPlan);
                });

        return mapToDto(plan);
    }

    @Transactional
    public NutritionPlanDto updateNutritionPlan(Long requestingUserId, Long clientId, UpdateNutritionPlanRequest request) {
        User requestingUser = userRepository.findById(requestingUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Only an actively connected trainer can set and update the client's macro goals
        boolean isTrainerConnected = relationRepository.existsByTrainerIdAndClientIdAndStatus(requestingUserId, clientId, "ACTIVE");
        if (!isTrainerConnected) {
            throw new UnauthorizedAccessException("Only your assigned trainer can set and update nutrition macro targets.");
        }

        User client = userRepository.findById(clientId)
                .orElseThrow(() -> new ResourceNotFoundException("Client not found"));

        NutritionPlan plan = nutritionPlanRepository.findByClientId(clientId)
                .orElseGet(() -> new NutritionPlan(client, requestingUser, 2400, 160, 250, 80));

        plan.setTrainer(requestingUser);
        plan.setDailyCalories(request.getDailyCalories());
        plan.setProteinGrams(request.getProteinGrams());
        plan.setCarbsGrams(request.getCarbsGrams());
        plan.setFatGrams(request.getFatGrams());

        if (request.getPlanTitle() != null && !request.getPlanTitle().trim().isEmpty()) {
            plan.setPlanTitle(request.getPlanTitle().trim());
        }
        if (request.getGuidelines() != null) {
            plan.setGuidelines(request.getGuidelines().trim());
        }
        if (request.getMealsJson() != null && !request.getMealsJson().trim().isEmpty()) {
            String sanitizedMealsJson = sanitizeMealsJson(request.getMealsJson().trim());
            plan.setMealsJson(sanitizedMealsJson);
            // Sync today's meals with the new trainer schedule
            syncMealsForToday(client, sanitizedMealsJson);
        }

        NutritionPlan saved = nutritionPlanRepository.save(plan);
        return mapToDto(saved);
    }

    @Transactional
    public List<MealLogDto> getMealsForDate(Long clientId, LocalDate date) {
        LocalDate targetDate = (date != null) ? date : LocalDate.now();

        List<MealLog> meals = mealLogRepository.findByClientIdAndLogDateAndIsDeletedFalseOrderByCreatedAtAsc(clientId, targetDate);

        // Auto-seed ONLY if no meals were ever seeded or created for today (count == 0)
        long totalEverLoggedToday = mealLogRepository.countByClientIdAndLogDate(clientId, targetDate);
        if (totalEverLoggedToday == 0 && targetDate.equals(LocalDate.now())) {
            User client = userRepository.findById(clientId)
                    .orElseThrow(() -> new ResourceNotFoundException("Client not found"));

            NutritionPlan plan = nutritionPlanRepository.findByClientId(clientId).orElse(null);
            if (plan != null && plan.getMealsJson() != null && !plan.getMealsJson().trim().isEmpty()) {
                meals = seedMealsFromJson(client, targetDate, plan.getMealsJson());
            }
        }

        return meals.stream().map(this::mapMealToDto).collect(Collectors.toList());
    }

    @Transactional
    public List<MealLogDto> getClientMealsForTrainer(Long requestingUserId, Long clientId, LocalDate date) {
        if (!requestingUserId.equals(clientId)) {
            boolean isTrainerConnected = relationRepository.existsByTrainerIdAndClientIdAndStatus(requestingUserId, clientId, "ACTIVE");
            if (!isTrainerConnected) {
                throw new UnauthorizedAccessException("Not authorized to view this client's nutrition meals");
            }
        }
        return getMealsForDate(clientId, date);
    }

    @Transactional
    public MealLogDto toggleMealCompletion(Long clientId, Long mealId) {
        MealLog meal = mealLogRepository.findByIdAndClientIdAndIsDeletedFalse(mealId, clientId)
                .orElseThrow(() -> new ResourceNotFoundException("Meal log not found"));

        boolean newStatus = !Boolean.TRUE.equals(meal.getIsCompleted());
        meal.setIsCompleted(newStatus);
        meal.setCompletedAt(newStatus ? java.time.LocalDateTime.now() : null);
        MealLog saved = mealLogRepository.save(meal);
        return mapMealToDto(saved);
    }

    @Transactional
    public MealLogDto createMealLog(Long clientId, CreateMealLogRequest request) {
        User client = userRepository.findById(clientId)
                .orElseThrow(() -> new ResourceNotFoundException("Client not found"));

        LocalDate date = (request.getLogDate() != null) ? request.getLogDate() : LocalDate.now();

        MealLog meal = new MealLog(
                client,
                date,
                request.getMealType(),
                request.getName(),
                request.getCalories(),
                request.getProteinGrams(),
                request.getCarbsGrams(),
                request.getFatGrams(),
                false,
                UrlValidationUtils.sanitizeImageUrl(request.getImageUrl())
        );
        meal.setScheduledTime(request.getScheduledTime());
        meal.setFoodItems(request.getFoodItems());

        MealLog saved = mealLogRepository.save(meal);
        return mapMealToDto(saved);
    }

    @Transactional
    public void deleteMealLog(Long clientId, Long mealId) {
        MealLog meal = mealLogRepository.findByIdAndClientIdAndIsDeletedFalse(mealId, clientId)
                .orElseThrow(() -> new ResourceNotFoundException("Meal log not found"));
        meal.setIsDeleted(true);
        mealLogRepository.save(meal);
    }

    private String sanitizeMealsJson(String rawJson) {
        try {
            JsonNode array = objectMapper.readTree(rawJson);
            if (array == null || !array.isArray()) {
                throw new BadRequestException("Meals schedule must be a valid JSON array");
            }
            for (JsonNode item : array) {
                if (item instanceof ObjectNode obj && obj.hasNonNull("imageUrl")) {
                    String sanitized = UrlValidationUtils.sanitizeImageUrl(obj.get("imageUrl").asText());
                    if (sanitized != null) {
                        obj.put("imageUrl", sanitized);
                    } else {
                        obj.remove("imageUrl");
                    }
                }
            }
            return objectMapper.writeValueAsString(array);
        } catch (BadRequestException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new BadRequestException("Meals schedule contains malformed JSON");
        }
    }

    private void syncMealsForToday(User client, String mealsJson) {
        if (mealsJson == null || mealsJson.trim().isEmpty()) {
            return;
        }
        LocalDate today = LocalDate.now();
        List<MealLog> todayMeals = mealLogRepository.findByClientIdAndLogDateAndIsDeletedFalseOrderByCreatedAtAsc(client.getId(), today);
        Set<String> completedMealKeys = new HashSet<>();
        for (MealLog m : todayMeals) {
            if (Boolean.TRUE.equals(m.getIsCompleted())) {
                // Preserve completed meal logs and their exact completion timestamps
                completedMealKeys.add(buildMealSyncKey(m.getMealType(), m.getName()));
            } else {
                m.setIsDeleted(true);
                mealLogRepository.save(m);
            }
        }
        seedMealsFromJson(client, today, mealsJson, completedMealKeys);
    }

    private String buildMealSyncKey(String mealType, String name) {
        String typeKey = mealType == null ? "MEAL" : mealType.trim().toUpperCase(Locale.ROOT);
        String nameKey = name == null ? "" : name.trim().toLowerCase(Locale.ROOT);
        return typeKey + "|" + nameKey;
    }

    private List<MealLog> seedMealsFromJson(User client, LocalDate date, String mealsJson) {
        return seedMealsFromJson(client, date, mealsJson, Collections.emptySet());
    }

    private List<MealLog> seedMealsFromJson(User client, LocalDate date, String mealsJson, Set<String> skipKeys) {
        if (mealsJson == null || mealsJson.trim().isEmpty()) {
            return Collections.emptyList();
        }
        try {
            JsonNode array = objectMapper.readTree(mealsJson);
            if (array != null && array.isArray()) {
                List<MealLog> toSave = new ArrayList<>();
                for (JsonNode item : array) {
                    String mealType = item.has("mealType") ? item.get("mealType").asText("MEAL") : "MEAL";
                    String name = item.has("name") ? item.get("name").asText("Meal") : "Meal";
                    if (skipKeys.contains(buildMealSyncKey(mealType, name))) {
                        continue;
                    }
                    int calories = item.has("calories") ? item.get("calories").asInt(400) : 400;
                    int protein = item.has("proteinGrams") ? item.get("proteinGrams").asInt(0) : 0;
                    int carbs = item.has("carbsGrams") ? item.get("carbsGrams").asInt(0) : 0;
                    int fat = item.has("fatGrams") ? item.get("fatGrams").asInt(0) : 0;
                    String scheduledTime = item.has("scheduledTime") ? item.get("scheduledTime").asText(null) : null;
                    String foodItems = item.has("foodItems") ? item.get("foodItems").asText(null) : null;
                    String rawImageUrl = item.has("imageUrl") ? item.get("imageUrl").asText(null) : null;
                    String imageUrl = null;
                    try {
                        imageUrl = UrlValidationUtils.sanitizeImageUrl(rawImageUrl);
                    } catch (Exception ignored) {
                        imageUrl = null;
                    }

                    MealLog meal = new MealLog(client, date, mealType, name, calories, protein, carbs, fat, false, imageUrl);
                    meal.setScheduledTime(scheduledTime);
                    meal.setFoodItems(foodItems);
                    toSave.add(meal);
                }
                if (!toSave.isEmpty()) {
                    return mealLogRepository.saveAll(toSave);
                }
            }
        } catch (Exception e) {
            log.warn("Error parsing mealsJson: {}", e.getMessage());
        }
        return Collections.emptyList();
    }

    private NutritionPlanDto mapToDto(NutritionPlan plan) {
        NutritionPlanDto dto = new NutritionPlanDto();
        dto.setId(plan.getId());
        dto.setClientId(plan.getClient().getId());
        dto.setDailyCalories(plan.getDailyCalories());
        dto.setProteinGrams(plan.getProteinGrams());
        dto.setCarbsGrams(plan.getCarbsGrams());
        dto.setFatGrams(plan.getFatGrams());
        dto.setPlanTitle(plan.getPlanTitle());
        dto.setGuidelines(plan.getGuidelines());
        dto.setMealsJson(plan.getMealsJson());

        // Consumed values are strictly derived from meals marked/completed today!
        LocalDate today = LocalDate.now();
        List<MealLog> completedMeals = mealLogRepository.findByClientIdAndLogDateAndIsCompletedTrueAndIsDeletedFalse(plan.getClient().getId(), today);

        int cal = completedMeals.stream().mapToInt(MealLog::getCalories).sum();
        int protein = completedMeals.stream().mapToInt(MealLog::getProteinGrams).sum();
        int carbs = completedMeals.stream().mapToInt(MealLog::getCarbsGrams).sum();
        int fat = completedMeals.stream().mapToInt(MealLog::getFatGrams).sum();

        dto.setCaloriesConsumed(cal);
        dto.setProteinConsumed(protein);
        dto.setCarbsConsumed(carbs);
        dto.setFatConsumed(fat);

        if (plan.getTrainer() != null) {
            dto.setTrainerId(plan.getTrainer().getId());
            dto.setTrainerName(plan.getTrainer().getFullName());
        }

        dto.setUpdatedAt(plan.getUpdatedAt());
        return dto;
    }

    private MealLogDto mapMealToDto(MealLog meal) {
        MealLogDto dto = new MealLogDto();
        dto.setId(meal.getId());
        dto.setClientId(meal.getClient().getId());
        dto.setLogDate(meal.getLogDate());
        dto.setMealType(meal.getMealType());
        dto.setName(meal.getName());
        dto.setCalories(meal.getCalories());
        dto.setProteinGrams(meal.getProteinGrams());
        dto.setCarbsGrams(meal.getCarbsGrams());
        dto.setFatGrams(meal.getFatGrams());
        dto.setIsCompleted(meal.getIsCompleted());
        dto.setScheduledTime(meal.getScheduledTime());
        dto.setFoodItems(meal.getFoodItems());
        dto.setImageUrl(meal.getImageUrl());
        dto.setCompletedAt(meal.getCompletedAt());
        return dto;
    }
}
