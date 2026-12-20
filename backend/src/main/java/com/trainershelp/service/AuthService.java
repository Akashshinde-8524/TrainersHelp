package com.trainershelp.service;

import com.trainershelp.dto.request.LoginRequest;
import com.trainershelp.dto.request.RegisterRequest;
import com.trainershelp.dto.response.AuthResponse;
import com.trainershelp.dto.response.InviteValidationResponse;
import com.trainershelp.dto.response.UserProfileResponse;
import com.trainershelp.entity.*;
import com.trainershelp.exception.BadRequestException;
import com.trainershelp.exception.ResourceNotFoundException;
import com.trainershelp.exception.UnauthorizedAccessException;
import com.trainershelp.repository.*;
import com.trainershelp.security.CustomUserDetails;
import com.trainershelp.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final TrainerProfileRepository trainerProfileRepository;
    private final ClientProfileRepository clientProfileRepository;
    private final TrainerClientRelationRepository relationRepository;
    private final ClientInvitationRepository invitationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(UserRepository userRepository,
                       TrainerProfileRepository trainerProfileRepository,
                       ClientProfileRepository clientProfileRepository,
                       TrainerClientRelationRepository relationRepository,
                       ClientInvitationRepository invitationRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.trainerProfileRepository = trainerProfileRepository;
        this.clientProfileRepository = clientProfileRepository;
        this.relationRepository = relationRepository;
        this.invitationRepository = invitationRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().toLowerCase().trim();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new BadRequestException("An account with this email already exists");
        }

        // Enforce invite-only client registration before creating any user record
        ClientInvitation validInvitation = null;
        if (request.getRole() == Role.CLIENT) {
            String rawInviteToken = request.getInviteToken() != null ? request.getInviteToken().trim() : "";
            if (rawInviteToken.isBlank()) {
                throw new BadRequestException("A valid trainer invitation token is required to create a Client account");
            }

            validInvitation = invitationRepository.findByInviteTokenForUpdate(rawInviteToken).orElse(null);
            if (validInvitation == null) {
                throw new BadRequestException("Invalid invitation token. Please use an invitation link from your personal trainer.");
            }
            if (validInvitation.isExpired() || "EXPIRED".equals(validInvitation.getStatus())) {
                throw new BadRequestException("This invitation link has expired. Please ask your trainer for a new invitation.");
            }
            if ("ACCEPTED".equals(validInvitation.getStatus())) {
                throw new BadRequestException("This invitation link has already been used.");
            }
            String invitedEmail = validInvitation.getClientEmail();
            if (invitedEmail != null && !invitedEmail.isBlank() && !invitedEmail.trim().equalsIgnoreCase(normalizedEmail)) {
                throw new BadRequestException("This invitation is bound to a different email address.");
            }
        }

        User user = new User();
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName().trim());
        user.setRole(request.getRole());
        user.setIsActive(true);
        user.setAvatarUrl(null);

        User savedUser = userRepository.save(user);

        // If Trainer, create trainer profile
        if (request.getRole() == Role.TRAINER) {
            TrainerProfile trainerProfile = new TrainerProfile();
            trainerProfile.setUser(savedUser);
            trainerProfile.setBio("Passionate certified trainer dedicated to helping clients build healthy habits and achieve lifelong fitness.");
            trainerProfile.setEducation("B.S. in Exercise Science, ACE Certified");
            trainerProfile.setExperienceYears(5);
            trainerProfile.setSpecializations(request.getSpecializations() != null ? request.getSpecializations() : "Weight Loss, Strength & Conditioning, Functional Fitness");
            trainerProfileRepository.save(trainerProfile);
        } else if (request.getRole() == Role.CLIENT) {
            ClientProfile clientProfile = new ClientProfile();
            clientProfile.setUser(savedUser);
            clientProfile.setPhone(request.getPhone());
            clientProfile.setFitnessGoal("Build consistency & strength");
            clientProfileRepository.save(clientProfile);

            TrainerClientRelation relation = new TrainerClientRelation();
            relation.setTrainer(validInvitation.getTrainer());
            relation.setClient(savedUser);
            relation.setStatus("ACTIVE");
            relationRepository.save(relation);

            validInvitation.setStatus("ACCEPTED");
            invitationRepository.saveAndFlush(validInvitation);
        }

        CustomUserDetails userDetails = new CustomUserDetails(savedUser);
        String token = jwtService.generateToken(userDetails);

        return new AuthResponse(
                token,
                savedUser.getId(),
                savedUser.getEmail(),
                savedUser.getFullName(),
                savedUser.getRole(),
                savedUser.getAvatarUrl()
        );
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail().toLowerCase().trim(),
                        request.getPassword()
                )
        );

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (request.getExpectedRole() != null && user.getRole() != request.getExpectedRole()) {
            String targetPortal = user.getRole() == Role.TRAINER ? "Trainer Login" : "Client Login";
            String currentRoleLabel = user.getRole() == Role.TRAINER ? "Trainer" : "Client";
            throw new UnauthorizedAccessException(
                    "This account is registered as a " + currentRoleLabel + ". Please sign in through the " + targetPortal + " portal."
            );
        }

        String token = jwtService.generateToken(userDetails);

        return new AuthResponse(
                token,
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getRole(),
                user.getAvatarUrl()
        );
    }

    @Transactional(readOnly = true)
    public InviteValidationResponse validateInvite(String token) {
        ClientInvitation invitation = invitationRepository.findByInviteToken(token)
                .orElse(null);

        if (invitation == null) {
            return new InviteValidationResponse(false, "Invalid invitation link");
        }

        if (invitation.isExpired() || "EXPIRED".equals(invitation.getStatus())) {
            return new InviteValidationResponse(false, "This invitation link has expired");
        }

        if ("ACCEPTED".equals(invitation.getStatus())) {
            return new InviteValidationResponse(false, "This invitation link has already been used");
        }

        User trainer = invitation.getTrainer();
        return new InviteValidationResponse(
                true,
                "Valid invitation",
                invitation.getInviteToken(),
                trainer.getId(),
                trainer.getFullName(),
                trainer.getAvatarUrl(),
                maskEmail(invitation.getClientEmail())
        );
    }

    private String maskEmail(String email) {
        if (email == null || email.isBlank()) {
            return null;
        }
        String trimmed = email.trim();
        int atIdx = trimmed.indexOf('@');
        if (atIdx <= 1) {
            return atIdx == 1 ? trimmed.charAt(0) + "***" + trimmed.substring(atIdx) : "***";
        }
        int visiblePrefix = Math.min(2, atIdx - 1);
        return trimmed.substring(0, visiblePrefix) + "***" + trimmed.substring(atIdx);
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getCurrentUserProfile() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof CustomUserDetails userDetails)) {
            throw new BadRequestException("No authenticated user found");
        }

        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        UserProfileResponse response = new UserProfileResponse();
        response.setId(user.getId());
        response.setEmail(user.getEmail());
        response.setFullName(user.getFullName());
        response.setRole(user.getRole());
        response.setAvatarUrl(user.getAvatarUrl());
        response.setCreatedAt(user.getCreatedAt());

        if (user.getRole() == Role.TRAINER) {
            trainerProfileRepository.findByUserId(user.getId()).ifPresent(tp -> {
                response.setBio(tp.getBio());
                response.setEducation(tp.getEducation());
                response.setExperienceYears(tp.getExperienceYears());
                response.setSpecializations(tp.getSpecializations());
                response.setSessionFeeSingle(tp.getSessionFeeSingle());
                response.setSessionFeeMonthly(tp.getSessionFeeMonthly());
                response.setSessionPlansJson(tp.getSessionPlansJson());
                response.setTransformationsJson(tp.getTransformationsJson());
            });
        } else if (user.getRole() == Role.CLIENT) {
            clientProfileRepository.findByUserId(user.getId()).ifPresent(cp -> {
                response.setPhone(cp.getPhone());
                response.setFitnessGoal(cp.getFitnessGoal());
            });

            relationRepository.findFirstByClientIdAndStatusOrderByConnectedAtDesc(user.getId(), "ACTIVE").ifPresent(rel -> {
                response.setConnectedTrainerId(rel.getTrainer().getId());
                response.setConnectedTrainerName(rel.getTrainer().getFullName());
            });
        }

        return response;
    }
}
