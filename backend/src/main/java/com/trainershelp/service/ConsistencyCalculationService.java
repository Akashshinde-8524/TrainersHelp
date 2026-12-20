package com.trainershelp.service;

import com.trainershelp.dto.response.DailyConsistencyDto;
import com.trainershelp.entity.Task;
import com.trainershelp.entity.TaskCompletion;
import com.trainershelp.entity.TaskFrequency;
import com.trainershelp.repository.TaskCompletionRepository;
import com.trainershelp.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.*;

@Service
public class ConsistencyCalculationService {

    private final TaskRepository taskRepository;
    private final TaskCompletionRepository taskCompletionRepository;

    public ConsistencyCalculationService(TaskRepository taskRepository,
                                         TaskCompletionRepository taskCompletionRepository) {
        this.taskRepository = taskRepository;
        this.taskCompletionRepository = taskCompletionRepository;
    }

    public static class ConsistencyResult {
        private final int overallPercentage;
        private final int totalDue;
        private final int totalCompleted;
        private final List<DailyConsistencyDto> dailyBreakdown;

        public ConsistencyResult(int overallPercentage, int totalDue, int totalCompleted, List<DailyConsistencyDto> dailyBreakdown) {
            this.overallPercentage = overallPercentage;
            this.totalDue = totalDue;
            this.totalCompleted = totalCompleted;
            this.dailyBreakdown = dailyBreakdown;
        }

        public int getOverallPercentage() {
            return overallPercentage;
        }

        public int getTotalDue() {
            return totalDue;
        }

        public int getTotalCompleted() {
            return totalCompleted;
        }

        public List<DailyConsistencyDto> getDailyBreakdown() {
            return dailyBreakdown;
        }
    }

    @Transactional(readOnly = true)
    public ConsistencyResult calculateConsistency(Long clientId, LocalDate startDate, LocalDate endDate) {
        List<Task> activeTasks = taskRepository.findByClientIdAndIsActiveTrue(clientId);
        List<TaskCompletion> completions = taskCompletionRepository.findByClientIdAndCompletionDateBetween(clientId, startDate, endDate);

        // Group completions by date and task_id
        Map<LocalDate, Set<Long>> completedTaskIdsByDate = new HashMap<>();
        for (TaskCompletion tc : completions) {
            completedTaskIdsByDate
                    .computeIfAbsent(tc.getCompletionDate(), d -> new HashSet<>())
                    .add(tc.getTask().getId());
        }

        List<DailyConsistencyDto> dailyList = new ArrayList<>();
        int accumulatedDue = 0;
        int accumulatedCompleted = 0;

        LocalDate current = startDate;
        while (!current.isAfter(endDate)) {
            DayOfWeek dow = current.getDayOfWeek();
            String dayName = dow.name(); // e.g. "MONDAY"
            String shortDay = dow.getDisplayName(TextStyle.SHORT, Locale.ENGLISH); // e.g. "Mon"

            // Count how many tasks are due on this date
            int tasksDue = 0;
            Set<Long> tasksDueIds = new HashSet<>();

            for (Task task : activeTasks) {
                // If created after current date, not due yet
                if (task.getCreatedAt() != null && task.getCreatedAt().toLocalDate().isAfter(current)) {
                    continue;
                }

                if (task.getFrequency() == TaskFrequency.DAILY) {
                    tasksDue++;
                    tasksDueIds.add(task.getId());
                } else if (task.getApplicableDays() != null && task.getApplicableDays().toUpperCase().contains(dayName)) {
                    tasksDue++;
                    tasksDueIds.add(task.getId());
                }
            }

            // Count how many due tasks were actually completed
            Set<Long> completedIds = completedTaskIdsByDate.getOrDefault(current, Collections.emptySet());
            int tasksCompleted = 0;
            for (Long dueId : tasksDueIds) {
                if (completedIds.contains(dueId)) {
                    tasksCompleted++;
                }
            }

            double dailyPercentage;
            if (tasksDue == 0) {
                dailyPercentage = 100.0; // Rest day or no tasks due
            } else {
                dailyPercentage = Math.min(100.0, ((double) tasksCompleted / tasksDue) * 100.0);
                accumulatedDue += tasksDue;
                accumulatedCompleted += tasksCompleted;
            }

            dailyList.add(new DailyConsistencyDto(current, shortDay, tasksDue, tasksCompleted, Math.round(dailyPercentage)));
            current = current.plusDays(1);
        }

        int overallPercentage = 100;
        if (accumulatedDue > 0) {
            overallPercentage = (int) Math.round(((double) accumulatedCompleted / accumulatedDue) * 100.0);
        }

        return new ConsistencyResult(overallPercentage, accumulatedDue, accumulatedCompleted, dailyList);
    }

    public ConsistencyResult calculatePast7DaysConsistency(Long clientId) {
        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(6);
        return calculateConsistency(clientId, startDate, today);
    }

    public ConsistencyResult calculatePast30DaysConsistency(Long clientId) {
        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(29);
        return calculateConsistency(clientId, startDate, today);
    }
}
