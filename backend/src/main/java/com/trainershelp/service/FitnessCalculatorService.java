package com.trainershelp.service;

import com.trainershelp.dto.request.BmiCalculationRequest;
import com.trainershelp.dto.request.BmrCalculationRequest;
import com.trainershelp.dto.request.TdeeCalculationRequest;
import com.trainershelp.dto.response.*;
import com.trainershelp.entity.CalculationHistory;
import com.trainershelp.entity.ClientProfile;
import com.trainershelp.entity.User;
import com.trainershelp.exception.BadRequestException;
import com.trainershelp.exception.ResourceNotFoundException;
import com.trainershelp.repository.CalculationHistoryRepository;
import com.trainershelp.repository.ClientProfileRepository;
import com.trainershelp.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Service
public class FitnessCalculatorService {

    private final UserRepository userRepository;
    private final ClientProfileRepository clientProfileRepository;
    private final CalculationHistoryRepository historyRepository;

    public FitnessCalculatorService(UserRepository userRepository,
                                    ClientProfileRepository clientProfileRepository,
                                    CalculationHistoryRepository historyRepository) {
        this.userRepository = userRepository;
        this.clientProfileRepository = clientProfileRepository;
        this.historyRepository = historyRepository;
    }

    @Transactional(readOnly = true)
    public CalculatorProfileDto getCalculatorProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        ClientProfile profile = clientProfileRepository.findByUserId(userId).orElse(null);

        Double height = 175.0;
        Double weight = 74.0;
        LocalDate dob = LocalDate.of(1998, 5, 14);
        String gender = "MALE";
        String goal = "Consistency & Strength";

        if (profile != null) {
            if (profile.getHeightCm() != null) height = profile.getHeightCm();
            if (profile.getWeightKg() != null) weight = profile.getWeightKg();
            if (profile.getDateOfBirth() != null) dob = profile.getDateOfBirth();
            if (profile.getGender() != null) gender = profile.getGender();
            if (profile.getFitnessGoal() != null) goal = profile.getFitnessGoal();
        }

        int age = calculateAge(dob);

        return new CalculatorProfileDto(user.getFullName(), height, weight, dob, age, gender, goal);
    }

    @Transactional
    public BmiResultDto calculateBmi(Long userId, BmiCalculationRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        double heightM = request.getHeightCm() / 100.0;
        double bmiRaw = request.getWeightKg() / (heightM * heightM);
        double bmi = Math.round(bmiRaw * 10.0) / 10.0;

        String category;
        if (bmi < 18.5) {
            category = "Underweight";
        } else if (bmi <= 24.9) {
            category = "Normal";
        } else if (bmi <= 29.9) {
            category = "Overweight";
        } else {
            category = "Obesity";
        }

        double minHealthyWeight = Math.round(18.5 * (heightM * heightM) * 10.0) / 10.0;
        double maxHealthyWeight = Math.round(24.9 * (heightM * heightM) * 10.0) / 10.0;

        LocalDateTime now = LocalDateTime.now();
        BmiResultDto result = new BmiResultDto(bmi, category, request.getHeightCm(), request.getWeightKg(),
                minHealthyWeight, maxHealthyWeight, now);

        // Save to History (Non-destructive, never overwriting historical entries)
        String inputsSummary = String.format(Locale.US, "Height: %.1f cm, Weight: %.1f kg", request.getHeightCm(), request.getWeightKg());
        String detailsJson = String.format(Locale.US, "{\"healthyMin\":%.1f,\"healthyMax\":%.1f,\"category\":\"%s\"}",
                minHealthyWeight, maxHealthyWeight, category);

        CalculationHistory history = new CalculationHistory(
                user,
                "BMI",
                bmi,
                category,
                inputsSummary,
                detailsJson,
                now
        );
        historyRepository.save(history);

        return result;
    }

    @Transactional
    public BmrResultDto calculateBmr(Long userId, BmrCalculationRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        boolean isMale = parseIsMale(request.getGender());

        // Mifflin-St Jeor formula
        // Male:   (10 × Weight) + (6.25 × Height) - (5 × Age) + 5
        // Female: (10 × Weight) + (6.25 × Height) - (5 × Age) - 161
        double bmrRaw;
        if (isMale) {
            bmrRaw = (10.0 * request.getWeightKg()) + (6.25 * request.getHeightCm()) - (5.0 * request.getAge()) + 5.0;
        } else {
            bmrRaw = (10.0 * request.getWeightKg()) + (6.25 * request.getHeightCm()) - (5.0 * request.getAge()) - 161.0;
        }

        double bmr = Math.round(bmrRaw * 10.0) / 10.0;
        int restingCalories = (int) Math.round(bmr);

        LocalDateTime now = LocalDateTime.now();
        String genderStr = isMale ? "MALE" : "FEMALE";
        BmrResultDto result = new BmrResultDto(bmr, restingCalories, request.getHeightCm(),
                request.getWeightKg(), request.getAge(), genderStr, now);

        String inputsSummary = String.format(Locale.US, "Weight: %.1f kg, Height: %.1f cm, Age: %d, Gender: %s",
                request.getWeightKg(), request.getHeightCm(), request.getAge(), genderStr);
        String detailsJson = String.format(Locale.US, "{\"restingCalories\":%d,\"formula\":\"Mifflin-St Jeor\"}", restingCalories);

        CalculationHistory history = new CalculationHistory(
                user,
                "BMR",
                bmr,
                restingCalories + " kcal/day",
                inputsSummary,
                detailsJson,
                now
        );
        historyRepository.save(history);

        return result;
    }

    @Transactional
    public TdeeResultDto calculateTdee(Long userId, TdeeCalculationRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        boolean isMale = parseIsMale(request.getGender());

        // 1. Calculate BMR using Mifflin-St Jeor
        double bmrRaw;
        if (isMale) {
            bmrRaw = (10.0 * request.getWeightKg()) + (6.25 * request.getHeightCm()) - (5.0 * request.getAge()) + 5.0;
        } else {
            bmrRaw = (10.0 * request.getWeightKg()) + (6.25 * request.getHeightCm()) - (5.0 * request.getAge()) - 161.0;
        }
        double bmr = Math.round(bmrRaw * 10.0) / 10.0;

        // 2. Multiplier lookup
        double multiplier = parseActivityMultiplier(request.getActivityLevel());
        String activityLabel = formatActivityLabel(request.getActivityLevel());

        double tdeeRaw = bmr * multiplier;
        double tdee = Math.round(tdeeRaw * 10.0) / 10.0;
        int maintenanceCalories = (int) Math.round(tdee);

        LocalDateTime now = LocalDateTime.now();
        TdeeResultDto result = new TdeeResultDto(bmr, activityLabel, multiplier, tdee, maintenanceCalories, now);

        String genderStr = isMale ? "MALE" : "FEMALE";
        String inputsSummary = String.format(Locale.US, "BMR: %.0f kcal, Activity: %s (%.3fx), Weight: %.1f kg",
                bmr, activityLabel, multiplier, request.getWeightKg());
        String detailsJson = String.format(Locale.US, "{\"maintenance\":%d,\"multiplier\":%.3f,\"mildLoss\":%d,\"moderateLoss\":%d,\"mildGain\":%d,\"moderateGain\":%d}",
                maintenanceCalories, multiplier, result.getMildLossCalories(), result.getModerateLossCalories(),
                result.getMildGainCalories(), result.getModerateGainCalories());

        CalculationHistory history = new CalculationHistory(
                user,
                "TDEE",
                tdee,
                maintenanceCalories + " kcal/day",
                inputsSummary,
                detailsJson,
                now
        );
        historyRepository.save(history);

        return result;
    }

    @Transactional(readOnly = true)
    public List<CalculationHistoryDto> getCalculationHistory(Long userId, String calculatorType) {
        List<CalculationHistory> list;
        if (calculatorType != null && !calculatorType.isBlank() && !"ALL".equalsIgnoreCase(calculatorType)) {
            list = historyRepository.findByUserIdAndCalculatorTypeOrderByCalculatedAtDesc(userId, calculatorType.toUpperCase());
        } else {
            list = historyRepository.findByUserIdOrderByCalculatedAtDesc(userId);
        }

        return list.stream()
                .map(h -> new CalculationHistoryDto(
                        h.getId(),
                        h.getCalculatorType(),
                        h.getResultValue(),
                        h.getResultCategory(),
                        h.getInputsSummary(),
                        h.getDetailsJson(),
                        h.getCalculatedAt()
                ))
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteHistoryEntry(Long userId, Long historyId) {
        CalculationHistory item = historyRepository.findById(historyId)
                .orElseThrow(() -> new ResourceNotFoundException("Calculation history item not found"));

        if (!item.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Not authorized to delete this history item");
        }
        historyRepository.delete(item);
    }

    @Transactional
    public void clearHistory(Long userId) {
        historyRepository.deleteByUserId(userId);
    }

    public static double parseActivityMultiplier(String level) {
        return switch (normalizeActivityLevel(level)) {
            case "SEDENTARY" -> 1.2;
            case "LIGHT" -> 1.375;
            case "MODERATE" -> 1.55;
            case "VERY_ACTIVE" -> 1.725;
            case "EXTRA_ACTIVE" -> 1.9;
            default -> throw new BadRequestException("Invalid activity level");
        };
    }

    public static String formatActivityLabel(String level) {
        return switch (normalizeActivityLevel(level)) {
            case "SEDENTARY" -> "Sedentary (Little or no exercise)";
            case "LIGHT" -> "Lightly Active (1-3 days/week)";
            case "MODERATE" -> "Moderately Active (3-5 days/week)";
            case "VERY_ACTIVE" -> "Very Active (6-7 days/week)";
            case "EXTRA_ACTIVE" -> "Extra Active (Athletic/Physical job)";
            default -> throw new BadRequestException("Invalid activity level");
        };
    }

    private static boolean parseIsMale(String rawGender) {
        if (rawGender == null || rawGender.isBlank()) {
            throw new BadRequestException("Gender must be either MALE or FEMALE");
        }
        String normalized = rawGender.trim().toUpperCase(Locale.ROOT);
        if ("MALE".equals(normalized)) {
            return true;
        }
        if ("FEMALE".equals(normalized)) {
            return false;
        }
        throw new BadRequestException("Gender must be either MALE or FEMALE");
    }

    private static String normalizeActivityLevel(String level) {
        if (level == null || level.isBlank()) {
            throw new BadRequestException("Activity level is required");
        }
        String normalized = level.trim().toUpperCase(Locale.ROOT).replace("-", "_").replace(" ", "_");
        return switch (normalized) {
            case "SEDENTARY" -> "SEDENTARY";
            case "LIGHT", "LIGHTLY_ACTIVE" -> "LIGHT";
            case "MODERATE", "MODERATELY_ACTIVE" -> "MODERATE";
            case "VERY", "VERY_ACTIVE" -> "VERY_ACTIVE";
            case "EXTRA", "EXTRA_ACTIVE" -> "EXTRA_ACTIVE";
            default -> throw new BadRequestException(
                    "Invalid activity level. Allowed values: SEDENTARY, LIGHTLY_ACTIVE, MODERATELY_ACTIVE, VERY_ACTIVE, EXTRA_ACTIVE"
            );
        };
    }

    private int calculateAge(LocalDate dateOfBirth) {
        if (dateOfBirth == null) return 26;
        return Period.between(dateOfBirth, LocalDate.now()).getYears();
    }
}
