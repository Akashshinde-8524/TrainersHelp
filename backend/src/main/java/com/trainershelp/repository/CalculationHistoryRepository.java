package com.trainershelp.repository;

import com.trainershelp.entity.CalculationHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CalculationHistoryRepository extends JpaRepository<CalculationHistory, Long> {
    List<CalculationHistory> findByUserIdOrderByCalculatedAtDesc(Long userId);
    List<CalculationHistory> findByUserIdAndCalculatorTypeOrderByCalculatedAtDesc(Long userId, String calculatorType);
    void deleteByUserId(Long userId);
}
