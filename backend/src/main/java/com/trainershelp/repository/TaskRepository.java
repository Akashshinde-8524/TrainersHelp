package com.trainershelp.repository;

import com.trainershelp.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByClientIdAndIsActiveTrue(Long clientId);
    List<Task> findByTrainerId(Long trainerId);
}
