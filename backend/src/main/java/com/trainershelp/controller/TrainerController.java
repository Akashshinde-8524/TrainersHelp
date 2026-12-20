package com.trainershelp.controller;

import com.trainershelp.dto.request.CreateInviteRequest;
import com.trainershelp.dto.request.TrainerProfileUpdateRequest;
import com.trainershelp.dto.response.*;
import com.trainershelp.security.CustomUserDetails;
import com.trainershelp.service.TrainerService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trainer")
@PreAuthorize("hasRole('TRAINER')")
public class TrainerController {

    private final TrainerService trainerService;

    public TrainerController(TrainerService trainerService) {
        this.trainerService = trainerService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<TrainerDashboardDto>> getDashboard(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        TrainerDashboardDto data = trainerService.getDashboardOverview(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(data));
    }

    @GetMapping("/clients")
    public ResponseEntity<ApiResponse<List<ClientSummaryDto>>> getClients(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false) String search) {
        List<ClientSummaryDto> clients = trainerService.getAllClients(userDetails.getId(), search);
        return ResponseEntity.ok(ApiResponse.success(clients));
    }

    @GetMapping("/clients/{clientId}")
    public ResponseEntity<ApiResponse<ClientDetailDto>> getClientDetails(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long clientId) {
        ClientDetailDto details = trainerService.getClientDetails(userDetails.getId(), clientId);
        return ResponseEntity.ok(ApiResponse.success(details));
    }

    @PostMapping("/clients/invite")
    public ResponseEntity<ApiResponse<InvitationDto>> inviteClient(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody(required = false) CreateInviteRequest request) {
        InvitationDto invitation = trainerService.createInvitation(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Invitation generated successfully", invitation));
    }

    @GetMapping("/clients/invitations")
    public ResponseEntity<ApiResponse<List<InvitationDto>>> getInvitations(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        List<InvitationDto> invitations = trainerService.getInvitations(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(invitations));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody TrainerProfileUpdateRequest request) {
        UserProfileResponse updated = trainerService.updateTrainerProfile(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", updated));
    }
}
