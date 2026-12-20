package com.trainershelp.repository;

import com.trainershelp.entity.MealLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface MealLogRepository extends JpaRepository<MealLog, Long> {

    List<MealLog> findByClientIdAndLogDateAndIsDeletedFalseOrderByCreatedAtAsc(Long clientId, LocalDate logDate);

    List<MealLog> findByClientIdAndLogDateAndIsCompletedTrueAndIsDeletedFalse(Long clientId, LocalDate logDate);

    long countByClientIdAndLogDate(Long clientId, LocalDate logDate);

    Optional<MealLog> findByIdAndClientIdAndIsDeletedFalse(Long id, Long clientId);

    Optional<MealLog> findTopByClientIdAndIsCompletedTrueAndIsDeletedFalseAndCompletedAtIsNotNullOrderByCompletedAtDesc(Long clientId);
}
