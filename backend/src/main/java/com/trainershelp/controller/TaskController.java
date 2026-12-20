package com.trainershelp.controller;

import com.trainershelp.dto.request.TaskCreateUpdateRequest;
import com.trainershelp.dto.response.ApiResponse;
import com.trainershelp.dto.response.TaskDto;
import com.trainershelp.dto.response.TaskToggleResultDto;
import com.trainershelp.security.CustomUserDetails;
import com.trainershelp.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping("/client/{clientId}")
    public ResponseEntity<ApiResponse<List<TaskDto>>> getTasksForClient(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long clientId) {
        List<TaskDto> tasks = taskService.getTasksForClient(userDetails.getId(), clientId);
        return ResponseEntity.ok(ApiResponse.success(tasks));
    }

    @PostMapping("/client/{clientId}")
    @PreAuthorize("hasRole('TRAINER')")
    public ResponseEntity<ApiResponse<TaskDto>> createTask(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long clientId,
            @Valid @RequestBody TaskCreateUpdateRequest request) {
        TaskDto created = taskService.createTask(userDetails.getId(), clientId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Task assigned successfully", created));
    }

    @PutMapping("/{taskId}")
    @PreAuthorize("hasRole('TRAINER')")
    public ResponseEntity<ApiResponse<TaskDto>> updateTask(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long taskId,
            @Valid @RequestBody TaskCreateUpdateRequest request) {
        TaskDto updated = taskService.updateTask(userDetails.getId(), taskId, request);
        return ResponseEntity.ok(ApiResponse.success("Task updated successfully", updated));
    }

    @DeleteMapping("/{taskId}")
    @PreAuthorize("hasRole('TRAINER')")
    public ResponseEntity<ApiResponse<Void>> deleteTask(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long taskId) {
        taskService.deleteTask(userDetails.getId(), taskId);
        return ResponseEntity.ok(ApiResponse.success("Task deleted successfully", null));
    }

    @PostMapping("/{taskId}/toggle")
    public ResponseEntity<ApiResponse<TaskToggleResultDto>> toggleTask(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long taskId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        TaskToggleResultDto result = taskService.toggleTaskCompletion(userDetails.getId(), taskId, date);
        return ResponseEntity.ok(ApiResponse.success(
                result.isCompleted() ? "Task marked as completed" : "Task marked as incomplete",
                result
        ));
    }
}
