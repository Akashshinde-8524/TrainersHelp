package com.trainershelp.service;

import com.trainershelp.dto.request.ClientProfileUpdateRequest;
import com.trainershelp.dto.response.*;
import com.trainershelp.entity.*;
import com.trainershelp.exception.ResourceNotFoundException;
import com.trainershelp.repository.*;
import com.trainershelp.util.UrlValidationUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ClientService {

    private final UserRepository userRepository;
    private final ClientProfileRepository clientProfileRepository;
    private final TrainerProfileRepository trainerProfileRepository;
    private final TrainerClientRelationRepository relationRepository;
    private final TaskRepository taskRepository;
    private final TaskCompletionRepository taskCompletionRepository;
    private final NutritionPlanRepository nutritionPlanRepository;
    private final MealLogRepository mealLogRepository;
    private final ConsistencyCalculationService consistencyService;

    public ClientService(UserRepository userRepository,
                         ClientProfileRepository clientProfileRepository,
                         TrainerProfileRepository trainerProfileRepository,
                         TrainerClientRelationRepository relationRepository,
                         TaskRepository taskRepository,
                         TaskCompletionRepository taskCompletionRepository,
                         NutritionPlanRepository nutritionPlanRepository,
                         MealLogRepository mealLogRepository,
                         ConsistencyCalculationService consistencyService) {
        this.userRepository = userRepository;
        this.clientProfileRepository = clientProfileRepository;
        this.trainerProfileRepository = trainerProfileRepository;
        this.relationRepository = relationRepository;
        this.taskRepository = taskRepository;
        this.taskCompletionRepository = taskCompletionRepository;
        this.nutritionPlanRepository = nutritionPlanRepository;
        this.mealLogRepository = mealLogRepository;
        this.consistencyService = consistencyService;
    }

    @Transactional(readOnly = true)
    public ClientDashboardDto getClientDashboard(Long clientId) {
        User client = userRepository.findById(clientId)
                .orElseThrow(() -> new ResourceNotFoundException("Client not found"));

        var calcResult = consistencyService.calculatePast7DaysConsistency(clientId);

        LocalDate today = LocalDate.now();
        String todayDayName = today.getDayOfWeek().name();

        List<Task> activeTasks = taskRepository.findByClientIdAndIsActiveTrue(clientId);
        List<TaskCompletion> todayCompletions = taskCompletionRepository.findByClientIdAndCompletionDate(clientId, today);
        Map<Long, TaskCompletion> completionMap = todayCompletions.stream()
                .collect(Collectors.toMap(tc -> tc.getTask().getId(), tc -> tc, (a, b) -> a));

        List<TaskDto> todayTasks = new ArrayList<>();
        int completedCount = 0;
        int dueCount = 0;

        for (Task task : activeTasks) {
            boolean isDueToday = false;
            if (task.getFrequency() == TaskFrequency.DAILY) {
                isDueToday = true;
            } else if (task.getApplicableDays() != null && task.getApplicableDays().toUpperCase().contains(todayDayName)) {
                isDueToday = true;
            }

            if (isDueToday) {
                dueCount++;
                TaskCompletion tc = completionMap.get(task.getId());
                boolean isDone = (tc != null);
                if (isDone) {
                    completedCount++;
                }

                TaskDto dto = new TaskDto();
                dto.setId(task.getId());
                dto.setClientId(clientId);
                dto.setTitle(task.getTitle());
                dto.setDescription(task.getDescription());
                dto.setCategory(task.getCategory());
                dto.setFrequency(task.getFrequency());
                dto.setApplicableDays(task.getApplicableDays());
                dto.setIsActive(task.getIsActive());
                dto.setCompletedToday(isDone);
                dto.setCompletedAt(isDone ? tc.getCompletedAt() : null);
                dto.setCreatedAt(task.getCreatedAt());
                todayTasks.add(dto);
            }
        }

        ClientDashboardDto dashboard = new ClientDashboardDto();
        dashboard.setWeeklyConsistency(calcResult.getOverallPercentage());
        dashboard.setCompletedTasksToday(completedCount);
        dashboard.setTotalTasksDueToday(dueCount);
        dashboard.setTodayTasks(todayTasks);
        dashboard.setWeeklyTrend(calcResult.getDailyBreakdown());

        // Nutrition targets & actual consumed calories from marked meals
        nutritionPlanRepository.findByClientId(clientId).ifPresent(np -> {
            dashboard.setCaloriesTarget(np.getDailyCalories());
        });
        int consumedCalories = mealLogRepository.findByClientIdAndLogDateAndIsCompletedTrueAndIsDeletedFalse(clientId, today)
                .stream().mapToInt(MealLog::getCalories).sum();
        dashboard.setCaloriesConsumed(consumedCalories);

        // Connected Coach Info
        relationRepository.findFirstByClientIdAndStatusOrderByConnectedAtDesc(clientId, "ACTIVE").ifPresent(rel -> {
            User trainer = rel.getTrainer();
            dashboard.setTrainerId(trainer.getId());
            dashboard.setTrainerName(trainer.getFullName());
            dashboard.setTrainerAvatar(trainer.getAvatarUrl());
            dashboard.setTrainerEmail(trainer.getEmail());
            trainerProfileRepository.findByUserId(trainer.getId()).ifPresent(tp -> {
                dashboard.setTrainerBio(tp.getBio());
            });
        });

        return dashboard;
    }

    @Transactional(readOnly = true)
    public ClientProgressHistoryDto getClientProgress(Long clientId, int days) {
        int windowDays = (days > 0 && days <= 60) ? days : 7;
        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(windowDays - 1);

        var calcResult = consistencyService.calculateConsistency(clientId, startDate, today);
        List<Task> activeTasks = taskRepository.findByClientIdAndIsActiveTrue(clientId);
        List<TaskCompletion> completions = taskCompletionRepository.findByClientIdAndCompletionDateBetween(clientId, startDate, today);

        Map<String, TaskCompletion> completedByTaskAndDate = new HashMap<>();
        for (TaskCompletion tc : completions) {
            completedByTaskAndDate.put(tc.getTask().getId() + "_" + tc.getCompletionDate().toString(), tc);
        }

        List<DayHistoryDto> dayHistories = new ArrayList<>();
        LocalDate current = today; // Show newest day first in history
        while (!current.isBefore(startDate)) {
            String dayName = current.getDayOfWeek().name();
            String shortDay = current.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);

            List<DailyTaskHistoryItemDto> dayTasks = new ArrayList<>();
            int completedCount = 0;
            int dueCount = 0;

            for (Task t : activeTasks) {
                // If created after this day, not due
                if (t.getCreatedAt() != null && t.getCreatedAt().toLocalDate().isAfter(current)) {
                    continue;
                }

                boolean isDue = (t.getFrequency() == TaskFrequency.DAILY) ||
                        (t.getApplicableDays() != null && t.getApplicableDays().toUpperCase().contains(dayName));

                if (isDue) {
                    dueCount++;
                    TaskCompletion tc = completedByTaskAndDate.get(t.getId() + "_" + current.toString());
                    boolean isDone = (tc != null);
                    if (isDone) completedCount++;
                    dayTasks.add(new DailyTaskHistoryItemDto(t.getId(), t.getTitle(), t.getCategory(), isDone, isDone ? tc.getCompletedAt() : null));
                }
            }

            dayHistories.add(new DayHistoryDto(current, shortDay, completedCount, dueCount, dayTasks));
            current = current.minusDays(1);
        }

        ClientProgressHistoryDto history = new ClientProgressHistoryDto();
        history.setConsistencyPercentage(calcResult.getOverallPercentage());
        history.setTotalCompleted(calcResult.getTotalCompleted());
        history.setTotalDue(calcResult.getTotalDue());
        history.setTotalMissed(Math.max(0, calcResult.getTotalDue() - calcResult.getTotalCompleted()));
        history.setTrendData(calcResult.getDailyBreakdown());
        history.setDaysHistory(dayHistories);

        return history;
    }

    @Transactional
    public UserProfileResponse updateClientProfile(Long clientId, ClientProfileUpdateRequest request) {
        User user = userRepository.findById(clientId)
                .orElseThrow(() -> new ResourceNotFoundException("Client not found"));

        user.setFullName(request.getFullName().trim());
        String sanitizedAvatar = UrlValidationUtils.sanitizeImageUrl(request.getAvatarUrl());
        if (sanitizedAvatar != null) {
            user.setAvatarUrl(sanitizedAvatar);
        }
        userRepository.save(user);

        ClientProfile profile = clientProfileRepository.findByUserId(clientId)
                .orElseGet(() -> {
                    ClientProfile newProfile = new ClientProfile();
                    newProfile.setUser(user);
                    return newProfile;
                });

        profile.setPhone(request.getPhone());
        profile.setFitnessGoal(request.getFitnessGoal());
        if (request.getDateOfBirth() != null) {
            profile.setDateOfBirth(request.getDateOfBirth());
        }
        clientProfileRepository.save(profile);

        UserProfileResponse response = new UserProfileResponse();
        response.setId(user.getId());
        response.setEmail(user.getEmail());
        response.setFullName(user.getFullName());
        response.setRole(user.getRole());
        response.setAvatarUrl(user.getAvatarUrl());
        response.setCreatedAt(user.getCreatedAt());
        response.setPhone(profile.getPhone());
        response.setFitnessGoal(profile.getFitnessGoal());

        relationRepository.findFirstByClientIdAndStatusOrderByConnectedAtDesc(clientId, "ACTIVE").ifPresent(rel -> {
            response.setConnectedTrainerId(rel.getTrainer().getId());
            response.setConnectedTrainerName(rel.getTrainer().getFullName());
        });

        return response;
    }

    @Transactional(readOnly = true)
    public List<TrainerPublicProfileDto> getAvailableTrainers(Long clientId, String search) {
        List<User> trainers = userRepository.findByRole(Role.TRAINER);
        Map<Long, TrainerProfile> profileByUserId = trainerProfileRepository.findAll().stream()
                .filter(p -> p.getUser() != null && p.getUser().getId() != null)
                .collect(Collectors.toMap(p -> p.getUser().getId(), p -> p, (a, b) -> a));
        String filter = (search != null) ? search.trim().toLowerCase() : "";

        List<TrainerPublicProfileDto> result = new ArrayList<>();
        for (User trainer : trainers) {
            if (!Boolean.TRUE.equals(trainer.getIsActive())) {
                continue;
            }
            TrainerProfile profile = profileByUserId.get(trainer.getId());

            String fullName = trainer.getFullName();
            String specs = (profile != null && profile.getSpecializations() != null) ? profile.getSpecializations() : "";
            String bio = (profile != null && profile.getBio() != null) ? profile.getBio() : "";

            if (!filter.isEmpty()) {
                boolean matches = fullName.toLowerCase().contains(filter)
                        || specs.toLowerCase().contains(filter)
                        || bio.toLowerCase().contains(filter);
                if (!matches) {
                    continue;
                }
            }

            result.add(mapToPublicProfile(trainer, profile, clientId));
        }

        return result;
    }

    @Transactional(readOnly = true)
    public TrainerPublicProfileDto getTrainerDetails(Long clientId, Long trainerId) {
        User trainer = userRepository.findById(trainerId)
                .filter(u -> u.getRole() == Role.TRAINER)
                .orElseThrow(() -> new ResourceNotFoundException("Trainer not found"));

        TrainerProfile profile = trainerProfileRepository.findByUserId(trainer.getId()).orElse(null);
        return mapToPublicProfile(trainer, profile, clientId);
    }

    private TrainerPublicProfileDto mapToPublicProfile(User trainer, TrainerProfile profile, Long clientId) {
        TrainerPublicProfileDto dto = new TrainerPublicProfileDto();
        dto.setId(trainer.getId());
        dto.setFullName(trainer.getFullName());
        dto.setAvatarUrl(trainer.getAvatarUrl());

        if (profile != null) {
            dto.setBio(profile.getBio());
            dto.setEducation(profile.getEducation());
            dto.setExperienceYears(profile.getExperienceYears());
            dto.setSpecializations(profile.getSpecializations());
            dto.setSessionFeeSingle(profile.getSessionFeeSingle());
            dto.setSessionFeeMonthly(profile.getSessionFeeMonthly());
            dto.setSessionPlansJson(profile.getSessionPlansJson());
            dto.setTransformationsJson(profile.getTransformationsJson());
        } else {
            dto.setExperienceYears(3);
            dto.setSpecializations("General Fitness, Strength");
            dto.setSessionFeeSingle(java.math.BigDecimal.valueOf(500));
            dto.setSessionFeeMonthly(java.math.BigDecimal.valueOf(5000));
        }

        boolean isConnected = relationRepository.existsByTrainerIdAndClientIdAndStatus(trainer.getId(), clientId, "ACTIVE");
        dto.setIsConnected(isConnected);
        // Only expose direct coach email to actively connected clients
        dto.setEmail(isConnected ? trainer.getEmail() : null);

        int activeClients = (int) relationRepository.countByTrainerIdAndStatus(trainer.getId(), "ACTIVE");
        dto.setActiveClientsCount(activeClients);

        dto.setRating(null);
        dto.setReviewCount(0);

        return dto;
    }
}
