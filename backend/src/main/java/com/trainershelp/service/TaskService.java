package com.trainershelp.service;

import com.trainershelp.dto.request.TaskCreateUpdateRequest;
import com.trainershelp.dto.response.TaskDto;
import com.trainershelp.dto.response.TaskToggleResultDto;
import com.trainershelp.entity.*;
import com.trainershelp.exception.BadRequestException;
import com.trainershelp.exception.ResourceNotFoundException;
import com.trainershelp.exception.UnauthorizedAccessException;
import com.trainershelp.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final TaskCompletionRepository taskCompletionRepository;
    private final UserRepository userRepository;
    private final TrainerClientRelationRepository relationRepository;

    public TaskService(TaskRepository taskRepository,
                       TaskCompletionRepository taskCompletionRepository,
                       UserRepository userRepository,
                       TrainerClientRelationRepository relationRepository) {
        this.taskRepository = taskRepository;
        this.taskCompletionRepository = taskCompletionRepository;
        this.userRepository = userRepository;
        this.relationRepository = relationRepository;
    }

    @Transactional(readOnly = true)
    public List<TaskDto> getTasksForClient(Long requestingUserId, Long clientId) {
        // Validate access: requesting user must be the client themselves or the assigned trainer
        validateClientOrTrainerAccess(requestingUserId, clientId);

        LocalDate today = LocalDate.now();
        List<Task> tasks = taskRepository.findByClientIdAndIsActiveTrue(clientId);
        List<TaskCompletion> todayCompletions = taskCompletionRepository.findByClientIdAndCompletionDate(clientId, today);
        Map<Long, TaskCompletion> completionMap = todayCompletions.stream()
                .collect(Collectors.toMap(tc -> tc.getTask().getId(), tc -> tc, (a, b) -> a));

        return tasks.stream().map(task -> {
            TaskCompletion tc = completionMap.get(task.getId());
            return mapToDto(task, tc != null, tc != null ? tc.getCompletedAt() : null);
        }).collect(Collectors.toList());
    }

    @Transactional
    public TaskDto createTask(Long trainerId, Long clientId, TaskCreateUpdateRequest request) {
        User trainer = userRepository.findById(trainerId)
                .orElseThrow(() -> new ResourceNotFoundException("Trainer not found"));
        User client = userRepository.findById(clientId)
                .orElseThrow(() -> new ResourceNotFoundException("Client not found"));

        // Verify ACTIVE trainer-client relationship
        boolean isConnected = relationRepository.existsByTrainerIdAndClientIdAndStatus(trainerId, clientId, "ACTIVE");
        if (!isConnected) {
            throw new UnauthorizedAccessException("You are not authorized to assign tasks to this client");
        }

        Task task = new Task();
        task.setTrainer(trainer);
        task.setClient(client);
        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());
        task.setCategory(request.getCategory());
        task.setFrequency(request.getFrequency());
        task.setApplicableDays(request.getApplicableDays() != null ? request.getApplicableDays() : "MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY,SATURDAY,SUNDAY");
        task.setIsActive(true);

        Task saved = taskRepository.save(task);
        return mapToDto(saved, false, null);
    }

    @Transactional
    public TaskDto updateTask(Long trainerId, Long taskId, TaskCreateUpdateRequest request) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        if (!task.getTrainer().getId().equals(trainerId)) {
            throw new UnauthorizedAccessException("You are not authorized to modify this task");
        }

        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription());
        task.setCategory(request.getCategory());
        task.setFrequency(request.getFrequency());
        if (request.getApplicableDays() != null) {
            task.setApplicableDays(request.getApplicableDays());
        }

        Task updated = taskRepository.save(task);
        var completionOpt = taskCompletionRepository.findByTaskIdAndCompletionDate(task.getId(), LocalDate.now());
        return mapToDto(updated, completionOpt.isPresent(), completionOpt.map(TaskCompletion::getCompletedAt).orElse(null));
    }

    @Transactional
    public void deleteTask(Long trainerId, Long taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        if (!task.getTrainer().getId().equals(trainerId)) {
            throw new UnauthorizedAccessException("You are not authorized to delete this task");
        }

        // Soft delete to protect historical data integrity
        task.setIsActive(false);
        taskRepository.save(task);
    }

    @Transactional
    public TaskToggleResultDto toggleTaskCompletion(Long userId, Long taskId, LocalDate date) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        // Only the assigned athlete can toggle task completion
        if (!task.getClient().getId().equals(userId)) {
            throw new UnauthorizedAccessException("Only the assigned client can mark their tasks as completed");
        }

        LocalDate today = LocalDate.now();
        LocalDate targetDate = (date != null) ? date : today;
        if (targetDate.isAfter(today)) {
            throw new BadRequestException("Cannot mark tasks as completed for a future date");
        }
        if (task.getCreatedAt() != null && targetDate.isBefore(task.getCreatedAt().toLocalDate())) {
            throw new BadRequestException("Cannot mark a task as completed before it was assigned");
        }

        var existing = taskCompletionRepository.findByTaskIdAndCompletionDate(taskId, targetDate);
        if (existing.isPresent()) {
            taskCompletionRepository.delete(existing.get());
            return new TaskToggleResultDto(taskId, false, targetDate, null);
        } else {
            TaskCompletion tc = new TaskCompletion(task, task.getClient(), targetDate);
            TaskCompletion saved = taskCompletionRepository.save(tc);
            return new TaskToggleResultDto(taskId, true, targetDate, saved.getCompletedAt());
        }
    }

    private void validateClientOrTrainerAccess(Long requestingUserId, Long clientId) {
        if (requestingUserId.equals(clientId)) {
            return; // Client accessing own tasks
        }
        boolean isConnected = relationRepository.existsByTrainerIdAndClientIdAndStatus(requestingUserId, clientId, "ACTIVE");
        if (!isConnected) {
            throw new UnauthorizedAccessException("Access denied to client tasks");
        }
    }

    private TaskDto mapToDto(Task task, boolean completedToday, java.time.LocalDateTime completedAt) {
        TaskDto dto = new TaskDto();
        dto.setId(task.getId());
        dto.setClientId(task.getClient().getId());
        dto.setTitle(task.getTitle());
        dto.setDescription(task.getDescription());
        dto.setCategory(task.getCategory());
        dto.setFrequency(task.getFrequency());
        dto.setApplicableDays(task.getApplicableDays());
        dto.setIsActive(task.getIsActive());
        dto.setCompletedToday(completedToday);
        dto.setCompletedAt(completedAt);
        dto.setCreatedAt(task.getCreatedAt());
        return dto;
    }
}
