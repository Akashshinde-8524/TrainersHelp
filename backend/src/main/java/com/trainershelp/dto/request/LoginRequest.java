package com.trainershelp.dto.request;

import com.trainershelp.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class LoginRequest {

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    private String password;

    private Role expectedRole;

    public LoginRequest() {
    }

    public LoginRequest(String email, String password) {
        this.email = email;
        this.password = password;
    }

    public LoginRequest(String email, String password, Role expectedRole) {
        this.email = email;
        this.password = password;
        this.expectedRole = expectedRole;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public Role getExpectedRole() {
        return expectedRole;
    }

    public void setExpectedRole(Role expectedRole) {
        this.expectedRole = expectedRole;
    }
}
