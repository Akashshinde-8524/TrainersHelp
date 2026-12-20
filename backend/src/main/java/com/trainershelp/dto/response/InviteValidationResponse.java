package com.trainershelp.dto.response;

public class InviteValidationResponse {

    private boolean valid;
    private String message;
    private String token;
    private Long trainerId;
    private String trainerName;
    private String trainerAvatar;
    private String clientEmail;

    public InviteValidationResponse() {
    }

    public InviteValidationResponse(boolean valid, String message) {
        this.valid = valid;
        this.message = message;
    }

    public InviteValidationResponse(boolean valid, String message, String token, Long trainerId,
                                    String trainerName, String trainerAvatar, String clientEmail) {
        this.valid = valid;
        this.message = message;
        this.token = token;
        this.trainerId = trainerId;
        this.trainerName = trainerName;
        this.trainerAvatar = trainerAvatar;
        this.clientEmail = clientEmail;
    }

    public boolean isValid() {
        return valid;
    }

    public void setValid(boolean valid) {
        this.valid = valid;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public Long getTrainerId() {
        return trainerId;
    }

    public void setTrainerId(Long trainerId) {
        this.trainerId = trainerId;
    }

    public String getTrainerName() {
        return trainerName;
    }

    public void setTrainerName(String trainerName) {
        this.trainerName = trainerName;
    }

    public String getTrainerAvatar() {
        return trainerAvatar;
    }

    public void setTrainerAvatar(String trainerAvatar) {
        this.trainerAvatar = trainerAvatar;
    }

    public String getClientEmail() {
        return clientEmail;
    }

    public void setClientEmail(String clientEmail) {
        this.clientEmail = clientEmail;
    }
}
