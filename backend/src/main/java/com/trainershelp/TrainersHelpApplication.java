package com.trainershelp;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.util.TimeZone;

@SpringBootApplication
public class TrainersHelpApplication {

    @Value("${app.timezone:Asia/Kolkata}")
    private String appTimezone;

    @PostConstruct
    void initTimezone() {
        if (appTimezone != null && !appTimezone.isBlank()) {
            TimeZone.setDefault(TimeZone.getTimeZone(appTimezone.trim()));
        }
    }

    public static void main(String[] args) {
        SpringApplication.run(TrainersHelpApplication.class, args);
    }
}
