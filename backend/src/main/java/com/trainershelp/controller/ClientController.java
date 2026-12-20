package com.trainershelp.controller;

import com.trainershelp.dto.request.ClientProfileUpdateRequest;
import com.trainershelp.dto.response.*;
import com.trainershelp.security.CustomUserDetails;
import com.trainershelp.service.ClientService;
import com.trainershelp.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/client")
@PreAuthorize("hasRole('CLIENT')")
public class ClientController {

    private final ClientService clientService;
    private final TaskService taskService;

    public ClientController(ClientService clientService, TaskService taskService) {
        this.clientService = clientService;
        this.taskService = taskService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<ClientDashboardDto>> getDashboard(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        ClientDashboardDto data = clientService.getClientDashboard(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(data));
    }

    @GetMapping("/progress")
    public ResponseEntity<ApiResponse<ClientProgressHistoryDto>> getProgress(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(defaultValue = "7") int days) {
        ClientProgressHistoryDto history = clientService.getClientProgress(userDetails.getId(), days);
        return ResponseEntity.ok(ApiResponse.success(history));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody ClientProfileUpdateRequest request) {
        UserProfileResponse updated = clientService.updateClientProfile(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", updated));
    }

    @GetMapping("/trainers")
    public ResponseEntity<ApiResponse<List<TrainerPublicProfileDto>>> getAvailableTrainers(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false) String search) {
        List<TrainerPublicProfileDto> trainers = clientService.getAvailableTrainers(userDetails.getId(), search);
        return ResponseEntity.ok(ApiResponse.success(trainers));
    }

    @GetMapping("/trainers/{trainerId}")
    public ResponseEntity<ApiResponse<TrainerPublicProfileDto>> getTrainerDetails(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long trainerId) {
        TrainerPublicProfileDto trainer = clientService.getTrainerDetails(userDetails.getId(), trainerId);
        return ResponseEntity.ok(ApiResponse.success(trainer));
    }

    @PostMapping("/tasks/{taskId}/toggle")
    public ResponseEntity<ApiResponse<TaskToggleResultDto>> toggleTask(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long taskId) {
        TaskToggleResultDto result = taskService.toggleTaskCompletion(userDetails.getId(), taskId, LocalDate.now());
        return ResponseEntity.ok(ApiResponse.success(
                result.isCompleted() ? "Task marked as completed" : "Task marked as incomplete",
                result
        ));
    }
}
