package com.trainershelp.dto.request;

import jakarta.validation.constraints.Email;

public class CreateInviteRequest {

    @Email(message = "Invalid email format")
    private String clientEmail;

    public CreateInviteRequest() {
    }

    public CreateInviteRequest(String clientEmail) {
        this.clientEmail = clientEmail;
    }

    public String getClientEmail() {
        return clientEmail;
    }

    public void setClientEmail(String clientEmail) {
        this.clientEmail = clientEmail;
    }
}
