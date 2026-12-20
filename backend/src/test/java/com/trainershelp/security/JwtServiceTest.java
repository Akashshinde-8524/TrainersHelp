package com.trainershelp.security;

import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    @Test
    void rejectsEmptyOrShortSecretOnStartup() {
        JwtService jwtService = new JwtService();

        ReflectionTestUtils.setField(jwtService, "secretKey", "");
        assertThrows(IllegalStateException.class, jwtService::validateSecretConfiguration);

        // Valid base64 but only 16 bytes (128 bits < 256 bits)
        ReflectionTestUtils.setField(jwtService, "secretKey", "MDEyMzQ1Njc4OWFiY2RlZg==");
        assertThrows(IllegalStateException.class, jwtService::validateSecretConfiguration);
    }

    @Test
    void acceptsValid256BitBase64Secret() {
        JwtService jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secretKey",
                "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970");
        assertDoesNotThrow(jwtService::validateSecretConfiguration);
    }
}
