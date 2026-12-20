package com.trainershelp.repository;

import com.trainershelp.entity.ClientInvitation;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClientInvitationRepository extends JpaRepository<ClientInvitation, Long> {
    Optional<ClientInvitation> findByInviteToken(String inviteToken);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT i FROM ClientInvitation i WHERE i.inviteToken = :token")
    Optional<ClientInvitation> findByInviteTokenForUpdate(@Param("token") String token);

    List<ClientInvitation> findByTrainerId(Long trainerId);
    List<ClientInvitation> findByTrainerIdAndStatus(Long trainerId, String status);
}
