package com.trainershelp.repository;

import com.trainershelp.entity.TrainerClientRelation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TrainerClientRelationRepository extends JpaRepository<TrainerClientRelation, Long> {

    List<TrainerClientRelation> findByTrainerId(Long trainerId);

    List<TrainerClientRelation> findByTrainerIdAndStatus(Long trainerId, String status);

    List<TrainerClientRelation> findByClientId(Long clientId);

    Optional<TrainerClientRelation> findFirstByClientIdAndStatusOrderByConnectedAtDesc(Long clientId, String status);

    Optional<TrainerClientRelation> findByTrainerIdAndClientId(Long trainerId, Long clientId);

    Optional<TrainerClientRelation> findByTrainerIdAndClientIdAndStatus(Long trainerId, Long clientId, String status);

    boolean existsByTrainerIdAndClientId(Long trainerId, Long clientId);

    boolean existsByTrainerIdAndClientIdAndStatus(Long trainerId, Long clientId, String status);

    long countByTrainerIdAndStatus(Long trainerId, String status);
}
