package com.trainershelp;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.trainershelp.config.DataInitializer;
import com.trainershelp.entity.User;
import com.trainershelp.repository.UserRepository;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Comparator;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:security_integration_test;MODE=MySQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1",
        "app.upload.dir=target/test-uploads",
        "app.security.auth-rate-limit-per-minute=1000"
})
class SecurityAndAuthIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DataInitializer dataInitializer;

    @AfterAll
    static void cleanTestUploads() throws Exception {
        Path uploadPath = Paths.get("target/test-uploads");
        if (Files.exists(uploadPath)) {
            Files.walk(uploadPath)
                    .sorted(Comparator.reverseOrder())
                    .forEach(p -> {
                        try {
                            Files.deleteIfExists(p);
                        } catch (Exception ignored) {
                        }
                    });
        }
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        String payload = objectMapper.writeValueAsString(java.util.Map.of("email", email, "password", password));
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andReturn();

        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        return root.get("data").get("token").asText();
    }

    private String createInviteToken(String trainerToken, String clientEmail) throws Exception {
        String body = clientEmail == null
                ? "{}"
                : objectMapper.writeValueAsString(java.util.Map.of("clientEmail", clientEmail));
        MvcResult invRes = mockMvc.perform(post("/api/trainer/clients/invite")
                        .header("Authorization", "Bearer " + trainerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.inviteUrl", containsString("/client/register?invite=")))
                .andReturn();
        return objectMapper.readTree(invRes.getResponse().getContentAsString())
                .get("data").get("inviteToken").asText();
    }

    @Test
    @DisplayName("Seeded trainer and client logins succeed including mixed-case email and portal separation")
    void testSeededLoginAndAuthMe() throws Exception {
        String trainerToken = loginAndGetToken("Trainer@Fitness.com", "password123");
        String clientToken = loginAndGetToken("client@fitness.com", "password123");

        // Role-separated logins succeed when expectedRole matches account role
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"trainer@fitness.com\",\"password\":\"password123\",\"expectedRole\":\"TRAINER\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value("TRAINER"));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"client@fitness.com\",\"password\":\"password123\",\"expectedRole\":\"CLIENT\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value("CLIENT"));

        // Cross-portal login blocked (trainer cannot log in via client portal & vice versa)
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"trainer@fitness.com\",\"password\":\"password123\",\"expectedRole\":\"CLIENT\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message", containsString("Trainer Login")));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"client@fitness.com\",\"password\":\"password123\",\"expectedRole\":\"TRAINER\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message", containsString("Client Login")));

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + trainerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value("TRAINER"));

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value("CLIENT"));
    }

    @Test
    @DisplayName("Invalid credentials return 401 and unauthenticated /me returns 401 JSON")
    void testAuthFailureResponses() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"trainer@fitness.com\",\"password\":\"wrongpass\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Invalid email or password"));

        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("Client signup enforces valid invite token, case-insensitive duplicate check & persistence across restart")
    void testRegisterPersistenceAcrossRestartAndDeactivation() throws Exception {
        // Client signup without invite token must fail
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Uninvited Athlete\",\"email\":\"uninvited@test.com\",\"password\":\"secret123\",\"role\":\"CLIENT\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        // Client signup with fabricated invite token must fail
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Fake Invite\",\"email\":\"fake.invite@test.com\",\"password\":\"secret123\",\"role\":\"CLIENT\",\"inviteToken\":\"INV-DOES-NOT-EXIST\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        String trainerToken = loginAndGetToken("trainer@fitness.com", "password123");
        String samInvite = createInviteToken(trainerToken, "sam.athlete@test.com");
        assertTrue(samInvite.startsWith("INV-") && samInvite.length() >= 30,
                "Invite token must be cryptographically strong high-entropy token");

        // Public validate-invite endpoint must mask clientEmail so full PII is not exposed
        mockMvc.perform(get("/api/auth/validate-invite/" + samInvite))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.valid").value(true))
                .andExpect(jsonPath("$.data.clientEmail").value("sa***@test.com"));

        // Invite bound to sam.athlete@test.com rejects another email without leaking bound address
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(java.util.Map.of(
                                "fullName", "Wrong Email",
                                "email", "someone.else@test.com",
                                "password", "secret123",
                                "role", "CLIENT",
                                "inviteToken", samInvite
                        ))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message", not(containsString("sam.athlete@test.com"))));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(java.util.Map.of(
                                "fullName", "Sam Athlete",
                                "email", "Sam.Athlete@Test.com",
                                "password", "secret123",
                                "role", "CLIENT",
                                "inviteToken", samInvite
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.token").isNotEmpty());

        // Reusing already-accepted invite token with another email must fail
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(java.util.Map.of(
                                "fullName", "Second User",
                                "email", "second.user@test.com",
                                "password", "secret123",
                                "role", "CLIENT",
                                "inviteToken", samInvite
                        ))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message", containsString("already been used")));

        // Case-insensitive duplicate email must return 400 Bad Request, not 500
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(java.util.Map.of(
                                "fullName", "Sam Duplicate",
                                "email", "sam.athlete@test.com",
                                "password", "secret123",
                                "role", "CLIENT",
                                "inviteToken", samInvite
                        ))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        // Simulate backend restart - DataInitializer must NOT wipe newly registered accounts
        dataInitializer.run();
        assertTrue(userRepository.existsByEmail("sam.athlete@test.com"));

        String samToken = loginAndGetToken("sam.athlete@test.com", "secret123");

        // Deactivating account must invalidate subsequent API calls with existing JWT
        User sam = userRepository.findByEmail("sam.athlete@test.com").orElseThrow();
        sam.setIsActive(false);
        userRepository.save(sam);

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + samToken))
                .andExpect(status().isUnauthorized());

        // Restore active state so IDOR test can also test separate client if needed
        sam.setIsActive(true);
        userRepository.save(sam);
    }

    @Test
    @DisplayName("IDOR & RBAC: Unauthorized user cannot read or modify another client's nutrition plan")
    void testIdorAndRoleEnforcement() throws Exception {
        String trainerToken = loginAndGetToken("trainer@fitness.com", "password123");
        String otherInvite = createInviteToken(trainerToken, null);
        String registerPayload = objectMapper.writeValueAsString(java.util.Map.of(
                "fullName", "Other Client",
                "email", "other.client@test.com",
                "password", "secret123",
                "role", "CLIENT",
                "inviteToken", otherInvite
        ));
        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andReturn();
        String otherToken = objectMapper.readTree(regRes.getResponse().getContentAsString()).get("data").get("token").asText();

        User alex = userRepository.findByEmail("client@fitness.com").orElseThrow();

        // Another client reading Alex's plan -> 403 Forbidden
        mockMvc.perform(get("/api/nutrition/plan/client/" + alex.getId())
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isForbidden());

        // Client trying trainer-only endpoint -> 403 Forbidden
        mockMvc.perform(put("/api/nutrition/plan/client/" + alex.getId())
                        .header("Authorization", "Bearer " + otherToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"dailyCalories\":2200,\"proteinGrams\":150,\"carbsGrams\":220,\"fatGrams\":70}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/trainer/dashboard")
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Uploads require auth, reject non-images & path traversal, and serve valid PNG with nosniff")
    void testFileUploadSecurityAndPathTraversal() throws Exception {
        // Unauthenticated upload blocked
        MockMultipartFile validPng = createValidPngMultipart("file", "avatar.png");
        mockMvc.perform(multipart("/api/upload/image").file(validPng))
                .andExpect(status().isUnauthorized());

        String clientToken = loginAndGetToken("client@fitness.com", "password123");

        // Disguised HTML/script with .png extension rejected
        MockMultipartFile fakeImage = new MockMultipartFile(
                "file", "evil.png", "image/png", "<script>alert(1)</script>".getBytes());
        mockMvc.perform(multipart("/api/upload/image")
                        .file(fakeImage)
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isBadRequest());

        // Fake WebP without valid VP8/VP8L/VP8X chunk identifier rejected
        MockMultipartFile fakeWebp = new MockMultipartFile(
                "file", "fake.webp", "image/webp", "RIFF1234WEBPFAKEpayload".getBytes());
        mockMvc.perform(multipart("/api/upload/image")
                        .file(fakeWebp)
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isBadRequest());

        // Path traversal attempt rejected
        mockMvc.perform(get("/api/uploads/..%2Fapplication.yml"))
                .andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/uploads/test.html"))
                .andExpect(status().isBadRequest());

        // Real PNG upload succeeds and serves cleanly with X-Content-Type-Options: nosniff
        MvcResult uploadResult = mockMvc.perform(multipart("/api/upload/image")
                        .file(validPng)
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.url", startsWith("/api/uploads/")))
                .andReturn();

        String fileUrl = objectMapper.readTree(uploadResult.getResponse().getContentAsString())
                .get("data").get("url").asText();

        mockMvc.perform(get(fileUrl))
                .andExpect(status().isOk())
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(content().contentType(MediaType.IMAGE_PNG));
    }

    @Test
    @DisplayName("Unsafe javascript: avatar URL is rejected with 400 Bad Request")
    void testRejectUnsafeJavascriptAvatarUrl() throws Exception {
        String clientToken = loginAndGetToken("client@fitness.com", "password123");

        mockMvc.perform(put("/api/client/profile")
                        .header("Authorization", "Bearer " + clientToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Alex Morgan\",\"avatarUrl\":\"javascript:alert(1)\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }

    private MockMultipartFile createValidPngMultipart(String fieldName, String filename) throws Exception {
        BufferedImage img = new BufferedImage(2, 2, BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        ImageIO.write(img, "png", baos);
        return new MockMultipartFile(fieldName, filename, "image/png", baos.toByteArray());
    }
}
