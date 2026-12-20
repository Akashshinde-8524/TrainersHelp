package com.trainershelp.controller;

import com.trainershelp.dto.request.LoginRequest;
import com.trainershelp.dto.request.RegisterRequest;
import com.trainershelp.dto.response.ApiResponse;
import com.trainershelp.dto.response.AuthResponse;
import com.trainershelp.dto.response.InviteValidationResponse;
import com.trainershelp.dto.response.UserProfileResponse;
import com.trainershelp.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Account created successfully", response));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }

    @GetMapping("/validate-invite/{token}")
    public ResponseEntity<ApiResponse<InviteValidationResponse>> validateInvite(@PathVariable String token) {
        InviteValidationResponse response = authService.validateInvite(token);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getCurrentUser() {
        UserProfileResponse response = authService.getCurrentUserProfile();
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}
