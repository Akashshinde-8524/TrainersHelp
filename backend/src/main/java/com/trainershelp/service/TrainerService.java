package com.trainershelp.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.trainershelp.dto.request.CreateInviteRequest;
import com.trainershelp.dto.request.TrainerProfileUpdateRequest;
import com.trainershelp.dto.response.*;
import com.trainershelp.entity.*;
import com.trainershelp.exception.BadRequestException;
import com.trainershelp.exception.ResourceNotFoundException;
import com.trainershelp.exception.UnauthorizedAccessException;
import com.trainershelp.repository.*;
import com.trainershelp.util.UrlValidationUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class TrainerService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final DateTimeFormatter LAST_ACTIVE_FORMAT = DateTimeFormatter.ofPattern("MMM d, yyyy", Locale.US);
    private final ObjectMapper objectMapper = new ObjectMapper();

    private final UserRepository userRepository;
    private final TrainerProfileRepository trainerProfileRepository;
    private final ClientProfileRepository clientProfileRepository;
    private final TrainerClientRelationRepository relationRepository;
    private final ClientInvitationRepository invitationRepository;
    private final TaskCompletionRepository taskCompletionRepository;
    private final MealLogRepository mealLogRepository;
    private final ConsistencyCalculationService consistencyService;
    private final TaskService taskService;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    public TrainerService(UserRepository userRepository,
                          TrainerProfileRepository trainerProfileRepository,
                          ClientProfileRepository clientProfileRepository,
                          TrainerClientRelationRepository relationRepository,
                          ClientInvitationRepository invitationRepository,
                          TaskCompletionRepository taskCompletionRepository,
                          MealLogRepository mealLogRepository,
                          ConsistencyCalculationService consistencyService,
                          TaskService taskService) {
        this.userRepository = userRepository;
        this.trainerProfileRepository = trainerProfileRepository;
        this.clientProfileRepository = clientProfileRepository;
        this.relationRepository = relationRepository;
        this.invitationRepository = invitationRepository;
        this.taskCompletionRepository = taskCompletionRepository;
        this.mealLogRepository = mealLogRepository;
        this.consistencyService = consistencyService;
        this.taskService = taskService;
    }

    @Transactional(readOnly = true)
    public TrainerDashboardDto getDashboardOverview(Long trainerId) {
        List<TrainerClientRelation> relations = relationRepository.findByTrainerIdAndStatus(trainerId, "ACTIVE");

        List<ClientSummaryDto> clientSummaries = new ArrayList<>();
        int needingAttentionCount = 0;
        int totalConsistencySum = 0;

        for (TrainerClientRelation relation : relations) {
            User client = relation.getClient();
            var calcResult = consistencyService.calculatePast7DaysConsistency(client.getId());
            int weeklyConsistency = calcResult.getOverallPercentage();

            if (weeklyConsistency < 60) {
                needingAttentionCount++;
            }
            totalConsistencySum += weeklyConsistency;

            ClientSummaryDto summary = new ClientSummaryDto();
            summary.setId(client.getId());
            summary.setFullName(client.getFullName());
            summary.setEmail(client.getEmail());
            summary.setAvatarUrl(client.getAvatarUrl());
            summary.setStatus(relation.getStatus());
            summary.setJoinedAt(relation.getConnectedAt());
            summary.setLastActive(resolveLastActive(client.getId()));
            summary.setWeeklyConsistency(weeklyConsistency);
            summary.setSparklineData(calcResult.getDailyBreakdown());

            clientSummaries.add(summary);
        }

        int avgConsistency = clientSummaries.isEmpty() ? 0 : totalConsistencySum / clientSummaries.size();

        return new TrainerDashboardDto(
                clientSummaries.size(),
                needingAttentionCount,
                avgConsistency,
                clientSummaries
        );
    }

    private String resolveLastActive(Long clientId) {
        LocalDateTime latestTask = taskCompletionRepository.findTopByClientIdOrderByCompletedAtDesc(clientId)
                .map(TaskCompletion::getCompletedAt)
                .orElse(null);
        LocalDateTime latestMeal = mealLogRepository
                .findTopByClientIdAndIsCompletedTrueAndIsDeletedFalseAndCompletedAtIsNotNullOrderByCompletedAtDesc(clientId)
                .map(MealLog::getCompletedAt)
                .orElse(null);

        LocalDateTime latest;
        if (latestTask == null) {
            latest = latestMeal;
        } else if (latestMeal == null) {
            latest = latestTask;
        } else {
            latest = latestTask.isAfter(latestMeal) ? latestTask : latestMeal;
        }

        if (latest == null) {
            return "No activity yet";
        }
        long daysAgo = ChronoUnit.DAYS.between(latest.toLocalDate(), LocalDate.now());
        if (daysAgo <= 0) {
            return "Active today";
        }
        if (daysAgo == 1) {
            return "Yesterday";
        }
        if (daysAgo < 7) {
            return daysAgo + " days ago";
        }
        return latest.format(LAST_ACTIVE_FORMAT);
    }

    @Transactional(readOnly = true)
    public List<ClientSummaryDto> getAllClients(Long trainerId, String search) {
        List<TrainerClientRelation> relations = relationRepository.findByTrainerId(trainerId);

        return relations.stream()
                .filter(rel -> {
                    if (search == null || search.isBlank()) return true;
                    String q = search.toLowerCase().trim();
                    User c = rel.getClient();
                    return c.getFullName().toLowerCase().contains(q) || c.getEmail().toLowerCase().contains(q);
                })
                .map(rel -> {
                    User client = rel.getClient();
                    var calcResult = consistencyService.calculatePast7DaysConsistency(client.getId());

                    ClientSummaryDto summary = new ClientSummaryDto();
                    summary.setId(client.getId());
                    summary.setFullName(client.getFullName());
                    summary.setEmail(client.getEmail());
                    summary.setAvatarUrl(client.getAvatarUrl());
                    summary.setStatus(rel.getStatus());
                    summary.setJoinedAt(rel.getConnectedAt());
                    summary.setLastActive(resolveLastActive(client.getId()));
                    summary.setWeeklyConsistency(calcResult.getOverallPercentage());
                    summary.setSparklineData(calcResult.getDailyBreakdown());
                    return summary;
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ClientDetailDto getClientDetails(Long trainerId, Long clientId) {
        TrainerClientRelation relation = relationRepository.findByTrainerIdAndClientIdAndStatus(trainerId, clientId, "ACTIVE")
                .orElseThrow(() -> new UnauthorizedAccessException("You are not actively connected with this client"));

        User client = relation.getClient();
        ClientProfile profile = clientProfileRepository.findByUserId(clientId).orElse(null);

        var weekResult = consistencyService.calculatePast7DaysConsistency(clientId);
        var monthResult = consistencyService.calculatePast30DaysConsistency(clientId);
        List<TaskDto> assignedTasks = taskService.getTasksForClient(trainerId, clientId);

        ClientDetailDto dto = new ClientDetailDto();
        dto.setId(client.getId());
        dto.setFullName(client.getFullName());
        dto.setEmail(client.getEmail());
        dto.setAvatarUrl(client.getAvatarUrl());
        dto.setStatus(relation.getStatus());
        dto.setJoinedAt(relation.getConnectedAt());

        if (profile != null) {
            dto.setPhone(profile.getPhone());
            dto.setFitnessGoal(profile.getFitnessGoal());
            dto.setDateOfBirth(profile.getDateOfBirth());
        }

        dto.setWeeklyConsistency(weekResult.getOverallPercentage());
        dto.setMonthlyConsistency(monthResult.getOverallPercentage());
        dto.setTotalCompletedTasksWeek(weekResult.getTotalCompleted());
        dto.setTotalDueTasksWeek(weekResult.getTotalDue());
        dto.setTrendData(weekResult.getDailyBreakdown());
        dto.setAssignedTasks(assignedTasks);

        return dto;
    }

    @Transactional
    public InvitationDto createInvitation(Long trainerId, CreateInviteRequest request) {
        User trainer = userRepository.findById(trainerId)
                .orElseThrow(() -> new ResourceNotFoundException("Trainer not found"));

        byte[] randomBytes = new byte[24];
        SECURE_RANDOM.nextBytes(randomBytes);
        String token = "INV-" + Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
        ClientInvitation invitation = new ClientInvitation();
        invitation.setTrainer(trainer);
        invitation.setInviteToken(token);
        invitation.setClientEmail(request != null ? request.getClientEmail() : null);
        invitation.setStatus("PENDING");
        invitation.setExpiresAt(LocalDateTime.now().plusDays(30));

        ClientInvitation saved = invitationRepository.save(invitation);

        InvitationDto dto = new InvitationDto();
        dto.setId(saved.getId());
        dto.setInviteToken(saved.getInviteToken());
        dto.setInviteUrl(frontendUrl + "/client/register?invite=" + saved.getInviteToken());
        dto.setClientEmail(saved.getClientEmail());
        dto.setStatus(saved.getStatus());
        dto.setExpiresAt(saved.getExpiresAt());
        dto.setCreatedAt(saved.getCreatedAt());
        dto.setExpired(saved.isExpired());

        return dto;
    }

    @Transactional(readOnly = true)
    public List<InvitationDto> getInvitations(Long trainerId) {
        return invitationRepository.findByTrainerId(trainerId).stream().map(inv -> {
            InvitationDto dto = new InvitationDto();
            dto.setId(inv.getId());
            dto.setInviteToken(inv.getInviteToken());
            dto.setInviteUrl(frontendUrl + "/client/register?invite=" + inv.getInviteToken());
            dto.setClientEmail(inv.getClientEmail());
            dto.setStatus(inv.getStatus());
            dto.setExpiresAt(inv.getExpiresAt());
            dto.setCreatedAt(inv.getCreatedAt());
            dto.setExpired(inv.isExpired());
            return dto;
        }).collect(Collectors.toList());
    }

    @Transactional
    public UserProfileResponse updateTrainerProfile(Long trainerId, TrainerProfileUpdateRequest request) {
        User user = userRepository.findById(trainerId)
                .orElseThrow(() -> new ResourceNotFoundException("Trainer not found"));

        user.setFullName(request.getFullName().trim());
        String sanitizedAvatar = UrlValidationUtils.sanitizeImageUrl(request.getAvatarUrl());
        if (sanitizedAvatar != null) {
            user.setAvatarUrl(sanitizedAvatar);
        }
        userRepository.save(user);

        TrainerProfile profile = trainerProfileRepository.findByUserId(trainerId)
                .orElseGet(() -> {
                    TrainerProfile newProfile = new TrainerProfile();
                    newProfile.setUser(user);
                    return newProfile;
                });

        profile.setBio(request.getBio());
        profile.setEducation(request.getEducation());
        profile.setExperienceYears(request.getExperienceYears());
        profile.setSpecializations(request.getSpecializations());
        if (request.getSessionFeeSingle() != null) {
            profile.setSessionFeeSingle(request.getSessionFeeSingle());
        }
        if (request.getSessionFeeMonthly() != null) {
            profile.setSessionFeeMonthly(request.getSessionFeeMonthly());
        }
        if (request.getSessionPlansJson() != null) {
            profile.setSessionPlansJson(validateJsonArray(request.getSessionPlansJson(), "Session plans"));
        }
        if (request.getTransformationsJson() != null) {
            profile.setTransformationsJson(sanitizeTransformationsJson(request.getTransformationsJson()));
        }
        trainerProfileRepository.save(profile);

        UserProfileResponse response = new UserProfileResponse();
        response.setId(user.getId());
        response.setEmail(user.getEmail());
        response.setFullName(user.getFullName());
        response.setRole(user.getRole());
        response.setAvatarUrl(user.getAvatarUrl());
        response.setBio(profile.getBio());
        response.setEducation(profile.getEducation());
        response.setExperienceYears(profile.getExperienceYears());
        response.setSpecializations(profile.getSpecializations());
        response.setSessionFeeSingle(profile.getSessionFeeSingle());
        response.setSessionFeeMonthly(profile.getSessionFeeMonthly());
        response.setSessionPlansJson(profile.getSessionPlansJson());
        response.setTransformationsJson(profile.getTransformationsJson());

        return response;
    }

    private String validateJsonArray(String rawJson, String fieldName) {
        if (rawJson == null || rawJson.isBlank()) {
            return "[]";
        }
        try {
            JsonNode node = objectMapper.readTree(rawJson);
            if (node == null || !node.isArray()) {
                throw new BadRequestException(fieldName + " must be a valid JSON array");
            }
            return objectMapper.writeValueAsString(node);
        } catch (BadRequestException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new BadRequestException(fieldName + " contains invalid JSON");
        }
    }

    private String sanitizeTransformationsJson(String rawJson) {
        if (rawJson == null || rawJson.isBlank()) {
            return "[]";
        }
        try {
            JsonNode node = objectMapper.readTree(rawJson);
            if (node == null || !node.isArray()) {
                throw new BadRequestException("Transformations must be a valid JSON array");
            }
            for (JsonNode item : node) {
                if (item instanceof ObjectNode obj) {
                    for (String key : List.of("beforeImageUrl", "afterImageUrl")) {
                        if (obj.hasNonNull(key)) {
                            String sanitized = UrlValidationUtils.sanitizeImageUrl(obj.get(key).asText());
                            if (sanitized != null) {
                                obj.put(key, sanitized);
                            } else {
                                obj.remove(key);
                            }
                        }
                    }
                }
            }
            return objectMapper.writeValueAsString(node);
        } catch (BadRequestException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new BadRequestException("Transformations contain invalid JSON");
        }
    }
}
