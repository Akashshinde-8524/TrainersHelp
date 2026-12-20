package com.trainershelp.repository;

import com.trainershelp.entity.TaskCompletion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface TaskCompletionRepository extends JpaRepository<TaskCompletion, Long> {

    Optional<TaskCompletion> findByTaskIdAndCompletionDate(Long taskId, LocalDate completionDate);

    List<TaskCompletion> findByClientIdAndCompletionDate(Long clientId, LocalDate completionDate);

    List<TaskCompletion> findByClientIdAndCompletionDateBetween(Long clientId, LocalDate startDate, LocalDate endDate);

    Optional<TaskCompletion> findTopByClientIdOrderByCompletedAtDesc(Long clientId);
}
