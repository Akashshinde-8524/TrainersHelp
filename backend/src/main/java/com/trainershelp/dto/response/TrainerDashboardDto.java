package com.trainershelp.dto.response;

import java.util.List;

public class TrainerDashboardDto {
    private int totalActiveClients;
    private int clientsNeedingAttention;
    private int averageConsistency;
    private List<ClientSummaryDto> clients;

    public TrainerDashboardDto() {
    }

    public TrainerDashboardDto(int totalActiveClients, int clientsNeedingAttention, int averageConsistency, List<ClientSummaryDto> clients) {
        this.totalActiveClients = totalActiveClients;
        this.clientsNeedingAttention = clientsNeedingAttention;
        this.averageConsistency = averageConsistency;
        this.clients = clients;
    }

    public int getTotalActiveClients() {
        return totalActiveClients;
    }

    public void setTotalActiveClients(int totalActiveClients) {
        this.totalActiveClients = totalActiveClients;
    }

    public int getClientsNeedingAttention() {
        return clientsNeedingAttention;
    }

    public void setClientsNeedingAttention(int clientsNeedingAttention) {
        this.clientsNeedingAttention = clientsNeedingAttention;
    }

    public int getAverageConsistency() {
        return averageConsistency;
    }

    public void setAverageConsistency(int averageConsistency) {
        this.averageConsistency = averageConsistency;
    }

    public List<ClientSummaryDto> getClients() {
        return clients;
    }

    public void setClients(List<ClientSummaryDto> clients) {
        this.clients = clients;
    }
}
