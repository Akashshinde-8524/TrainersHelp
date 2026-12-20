package com.trainershelp;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.trainershelp.entity.*;
import com.trainershelp.repository.TaskCompletionRepository;
import com.trainershelp.repository.TaskRepository;
import com.trainershelp.repository.UserRepository;
import com.trainershelp.service.ConsistencyCalculationService;
import com.trainershelp.service.TaskService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:core_regression_test;MODE=MySQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1",
        "app.upload.dir=target/test-uploads-regression",
        "app.security.auth-rate-limit-per-minute=1000"
})
class CoreWorkflowsRegressionTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private TaskCompletionRepository completionRepository;

    @Autowired
    private com.trainershelp.repository.TrainerClientRelationRepository relationRepository;

    @Autowired
    private ConsistencyCalculationService consistencyService;

    @Autowired
    private TaskService taskService;

    private String loginToken(String email, String password, String expectedRole) throws Exception {
        String payload = objectMapper.writeValueAsString(Map.of(
                "email", email,
                "password", password,
                "expectedRole", expectedRole
        ));
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString())
                .get("data").get("token").asText();
    }

    private JsonNode registerInvitedClient(String trainerToken, String fullName, String email) throws Exception {
        MvcResult invRes = mockMvc.perform(post("/api/trainer/clients/invite")
                        .header("Authorization", "Bearer " + trainerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("clientEmail", email))))
                .andExpect(status().isOk())
                .andReturn();
        String inviteToken = objectMapper.readTree(invRes.getResponse().getContentAsString())
                .get("data").get("inviteToken").asText();

        String regBody = objectMapper.writeValueAsString(Map.of(
                "fullName", fullName,
                "email", email,
                "password", "secret123",
                "role", "CLIENT",
                "inviteToken", inviteToken
        ));
        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(regBody))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(regRes.getResponse().getContentAsString()).get("data");
    }

    @Test
    @DisplayName("Mathematical invariants: rest days never penalize, created-date filtering holds, unique completions enforced")
    void testConsistencyMathInvariants_RestDaysAndUniqueCompletions() throws Exception {
        String trainerToken = loginToken("trainer@fitness.com", "password123", "TRAINER");
        JsonNode clientData = registerInvitedClient(trainerToken, "Math Invariant Client", "invariants.client@test.com");
        long clientId = clientData.get("id").asLong();

        User trainer = userRepository.findByEmail("trainer@fitness.com").orElseThrow();
        User client = userRepository.findById(clientId).orElseThrow();

        LocalDate today = LocalDate.now();
        LocalDate dayMinus4 = today.minusDays(4);
        LocalDate dayMinus2 = today.minusDays(2);
        String onlyMinus2DayName = dayMinus2.getDayOfWeek().name();

        // Task 1: Specific day task scheduled ONLY on (today - 2), created 4 days ago
        // Unassigned days (-4, -3, -1, 0) must act as non-penalizing rest days!
        Task specificTask = new Task(
                trainer,
                client,
                "Specific Day Conditioning",
                "Only due on a single day",
                TaskCategory.STEPS,
                TaskFrequency.SPECIFIC_DAYS,
                onlyMinus2DayName
        );
        specificTask.setCreatedAt(dayMinus4.atTime(9, 0));
        specificTask = taskRepository.save(specificTask);

        // Task 2: Daily task created today -> must NOT penalize past days (-4 .. -1)!
        Task dailyTodayTask = new Task(
                trainer,
                client,
                "Hydration Baseline",
                "Started today",
                TaskCategory.WATER,
                TaskFrequency.DAILY,
                "MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY,SATURDAY,SUNDAY"
        );
        dailyTodayTask.setCreatedAt(today.atTime(8, 0));
        dailyTodayTask = taskRepository.save(dailyTodayTask);

        // Complete the specific-day task on its due day (-2), leave today's daily task incomplete
        // Expected: Total due over [today-4 .. today] = 1 (specific on -2) + 1 (daily on today) = 2 due, 1 done -> 50%
        completionRepository.save(new TaskCompletion(specificTask, client, dayMinus2));

        var result = consistencyService.calculateConsistency(clientId, dayMinus4, today);
        assertEquals(2, result.getTotalDue(), "Only due dates since task creation should be counted");
        assertEquals(1, result.getTotalCompleted(), "Only matching completions should be counted");
        assertEquals(50, result.getOverallPercentage(), "(1 / 2) * 100 must equal 50%");

        // Complete today's daily task via TaskService -> 2 / 2 = 100% and timestamp populated
        var toggleOn = taskService.toggleTaskCompletion(clientId, dailyTodayTask.getId(), today);
        assertTrue(toggleOn.isCompleted());
        assertNotNull(toggleOn.getCompletedAt());

        var updatedResult = consistencyService.calculateConsistency(clientId, dayMinus4, today);
        assertEquals(2, updatedResult.getTotalDue());
        assertEquals(2, updatedResult.getTotalCompleted());
        assertEquals(100, updatedResult.getOverallPercentage());

        // DB unique constraint (task_id, completion_date) must reject duplicate completion inserts
        Task finalDailyTask = dailyTodayTask;
        assertThrows(DataIntegrityViolationException.class, () -> {
            completionRepository.saveAndFlush(new TaskCompletion(finalDailyTask, client, today));
        });
    }

    @Test
    @DisplayName("End-to-end Trainer & Client workflows: tasks, nutrition manager, meal logs, recipes & cross-trainer IDOR")
    void testTrainerClientTaskNutritionMealsAndIdorWorkflow() throws Exception {
        String trainerToken = loginToken("trainer@fitness.com", "password123", "TRAINER");
        JsonNode clientReg = registerInvitedClient(trainerToken, "Workflow Athlete", "workflow.athlete@test.com");
        String clientToken = clientReg.get("token").asText();
        long clientId = clientReg.get("id").asLong();

        // Register a second trainer who is NOT connected to Workflow Athlete
        MvcResult otherTrainerRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", "Unrelated Coach",
                                "email", "unrelated.coach@test.com",
                                "password", "secret123",
                                "role", "TRAINER",
                                "specializations", "Yoga"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        String otherTrainerToken = objectMapper.readTree(otherTrainerRes.getResponse().getContentAsString())
                .get("data").get("token").asText();

        // IDOR checks: Unrelated trainer cannot access client details, tasks, or nutrition plan
        mockMvc.perform(get("/api/trainer/clients/" + clientId)
                        .header("Authorization", "Bearer " + otherTrainerToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/tasks/client/" + clientId)
                        .header("Authorization", "Bearer " + otherTrainerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Unauthorized Task\",\"category\":\"WORKOUT\",\"frequency\":\"DAILY\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/nutrition/plan/client/" + clientId)
                        .header("Authorization", "Bearer " + otherTrainerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"dailyCalories\":1900,\"proteinGrams\":140,\"carbsGrams\":180,\"fatGrams\":60}"))
                .andExpect(status().isForbidden());

        // Assigned Trainer creates a task for Workflow Athlete
        MvcResult createdTaskRes = mockMvc.perform(post("/api/tasks/client/" + clientId)
                        .header("Authorization", "Bearer " + trainerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "Pull Day Strength",
                                "description", "Lat pulldown, barbell row, face pulls",
                                "category", "WORKOUT",
                                "frequency", "DAILY",
                                "applicableDays", "MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY,SATURDAY,SUNDAY"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.title").value("Pull Day Strength"))
                .andReturn();
        long taskId = objectMapper.readTree(createdTaskRes.getResponse().getContentAsString())
                .get("data").get("id").asLong();

        // Trainer cannot toggle a client's task; Client toggles it cleanly with timestamp
        mockMvc.perform(post("/api/tasks/" + taskId + "/toggle")
                        .header("Authorization", "Bearer " + trainerToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/client/tasks/" + taskId + "/toggle")
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.completed").value(true))
                .andExpect(jsonPath("$.data.completedAt").isNotEmpty());

        // Trainer sees exact completion state & timestamp on client detail page endpoint
        mockMvc.perform(get("/api/trainer/clients/" + clientId)
                        .header("Authorization", "Bearer " + trainerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.assignedTasks[0].title").value("Pull Day Strength"))
                .andExpect(jsonPath("$.data.assignedTasks[0].completedToday").value(true))
                .andExpect(jsonPath("$.data.assignedTasks[0].completedAt").isNotEmpty());

        // Client CANNOT alter trainer-managed nutrition plan macros
        mockMvc.perform(put("/api/nutrition/plan/client/" + clientId)
                        .header("Authorization", "Bearer " + clientToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"dailyCalories\":1500,\"proteinGrams\":100,\"carbsGrams\":120,\"fatGrams\":50}"))
                .andExpect(status().isForbidden());

        // Assigned Trainer configures full Diet & Macro Plan via Universal Diet Manager API
        String mealsJson = "[{\"id\":1,\"mealType\":\"BREAKFAST\",\"scheduledTime\":\"08:30 AM\",\"name\":\"Egg White Scramble & Toast\",\"foodItems\":\"6 egg whites, 2 sourdough slices\",\"calories\":480,\"proteinGrams\":38,\"carbsGrams\":52,\"fatGrams\":12}]";
        mockMvc.perform(put("/api/nutrition/plan/client/" + clientId)
                        .header("Authorization", "Bearer " + trainerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "dailyCalories", 2500,
                                "proteinGrams", 180,
                                "carbsGrams", 260,
                                "fatGrams", 75,
                                "planTitle", "Lean Recomp Chart",
                                "guidelines", "Drink 3.5L water daily",
                                "mealsJson", mealsJson
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.dailyCalories").value(2500))
                .andExpect(jsonPath("$.data.planTitle").value("Lean Recomp Chart"));

        // Client fetches meals, sees assigned schedule, and marks meal eaten
        MvcResult mealsRes = mockMvc.perform(get("/api/nutrition/meals")
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].name").value("Egg White Scramble & Toast"))
                .andExpect(jsonPath("$.data[0].scheduledTime").value("08:30 AM"))
                .andReturn();
        long mealId = objectMapper.readTree(mealsRes.getResponse().getContentAsString())
                .get("data").get(0).get("id").asLong();

        mockMvc.perform(post("/api/nutrition/meals/" + mealId + "/toggle")
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.isCompleted").value(true))
                .andExpect(jsonPath("$.data.completedAt").isNotEmpty());

        // Trainer inspects client's meal completion and sees timestamp
        mockMvc.perform(get("/api/nutrition/meals/client/" + clientId)
                        .header("Authorization", "Bearer " + trainerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].isCompleted").value(true))
                .andExpect(jsonPath("$.data[0].completedAt").isNotEmpty());

        // Recipes explorer returns seeded meals
        mockMvc.perform(get("/api/recipes")
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(1))));
    }

    @Test
    @DisplayName("Calculators API preserves non-destructive history and leaves client profile unchanged")
    void testCalculatorsPersistenceHistoryAndProfileIsolation() throws Exception {
        String trainerToken = loginToken("trainer@fitness.com", "password123", "TRAINER");
        JsonNode clientReg = registerInvitedClient(trainerToken, "Calculator Athlete", "calc.athlete@test.com");
        String clientToken = clientReg.get("token").asText();

        // Trainer cannot access client calculator endpoints
        mockMvc.perform(post("/api/client/calculators/bmi")
                        .header("Authorization", "Bearer " + trainerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"heightCm\":175,\"weightKg\":75}"))
                .andExpect(status().isForbidden());

        // Compute BMI twice with different inputs -> both saved chronologically
        mockMvc.perform(post("/api/client/calculators/bmi")
                        .header("Authorization", "Bearer " + clientToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"heightCm\":175.0,\"weightKg\":80.0}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.bmiValue").value(closeTo(26.1, 0.1)))
                .andExpect(jsonPath("$.data.category").value("Overweight"));

        mockMvc.perform(post("/api/client/calculators/bmi")
                        .header("Authorization", "Bearer " + clientToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"heightCm\":175.0,\"weightKg\":72.0}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.bmiValue").value(closeTo(23.5, 0.1)))
                .andExpect(jsonPath("$.data.category").value("Normal"));

        // Compute BMR & TDEE
        mockMvc.perform(post("/api/client/calculators/bmr")
                        .header("Authorization", "Bearer " + clientToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"heightCm\":175.0,\"weightKg\":72.0,\"age\":26,\"gender\":\"MALE\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.bmrValue").value(closeTo(1688.8, 0.2)));

        mockMvc.perform(post("/api/client/calculators/tdee")
                        .header("Authorization", "Bearer " + clientToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"heightCm\":175.0,\"weightKg\":72.0,\"age\":26,\"gender\":\"MALE\",\"activityLevel\":\"MODERATE\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.activityMultiplier").value(1.55))
                .andExpect(jsonPath("$.data.tdeeValue").value(closeTo(2617.6, 0.5)));

        // History retains ALL 4 calculations without overwriting older BMI estimate
        mockMvc.perform(get("/api/client/calculators/history?type=ALL")
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(4)));

        // Temporary calculator estimates (80.0 / 72.0 kg) did NOT overwrite saved ClientProfile defaults (175.0 cm / 74.0 kg)
        mockMvc.perform(get("/api/client/calculators/profile")
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.heightCm").value(175.0))
                .andExpect(jsonPath("$.data.weightKg").value(74.0));
    }

    @Test
    @DisplayName("Batch 2 guards: DTO validation, JSON URL sanitization, trainer email privacy, and ACTIVE-only relation enforcement")
    void testBatch2AuthPrivacyAndValidationGuards() throws Exception {
        String trainerToken = loginToken("trainer@fitness.com", "password123", "TRAINER");
        JsonNode clientReg = registerInvitedClient(trainerToken, "Batch2 Client", "batch2.client@test.com");
        String clientToken = clientReg.get("token").asText();
        long clientId = clientReg.get("id").asLong();

        // @Valid on invite endpoint rejects invalid email
        mockMvc.perform(post("/api/trainer/clients/invite")
                        .header("Authorization", "Bearer " + trainerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"clientEmail\":\"not-an-email\"}"))
                .andExpect(status().isBadRequest());

        // Negative meal calories rejected
        mockMvc.perform(post("/api/nutrition/meals")
                        .header("Authorization", "Bearer " + clientToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"mealType\":\"SNACK\",\"name\":\"Bad Meal\",\"calories\":-500}"))
                .andExpect(status().isBadRequest());

        // Unsafe javascript: image URL inside transformationsJson rejected
        mockMvc.perform(put("/api/trainer/profile")
                        .header("Authorization", "Bearer " + trainerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"James Carter\",\"transformationsJson\":\"[{\\\"beforeImageUrl\\\":\\\"javascript:alert(1)\\\"}]\"}"))
                .andExpect(status().isBadRequest());

        // Unsafe javascript: image URL inside mealsJson rejected
        mockMvc.perform(put("/api/nutrition/plan/client/" + clientId)
                        .header("Authorization", "Bearer " + trainerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"dailyCalories\":2200,\"proteinGrams\":150,\"carbsGrams\":220,\"fatGrams\":70,\"mealsJson\":\"[{\\\"name\\\":\\\"Meal\\\",\\\"imageUrl\\\":\\\"javascript:alert(1)\\\"}]\"}"))
                .andExpect(status().isBadRequest());

        // Register a second trainer: unconnected client browsing /api/client/trainers must NOT see coach2 email
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", "Private Coach",
                                "email", "private.coach@test.com",
                                "password", "secret123",
                                "role", "TRAINER"
                        ))))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/client/trainers?search=Private")
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].fullName").value("Private Coach"))
                .andExpect(jsonPath("$.data[0].email").value(nullValue()));

        // Deactivating a trainer-client relation must revoke trainer access immediately
        User trainer = userRepository.findByEmail("trainer@fitness.com").orElseThrow();
        var relRepo = relationRepository.findByTrainerIdAndClientId(trainer.getId(), clientId).orElseThrow();
        relRepo.setStatus("INACTIVE");
        relationRepository.saveAndFlush(relRepo);

        mockMvc.perform(get("/api/trainer/clients/" + clientId)
                        .header("Authorization", "Bearer " + trainerToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/nutrition/plan/client/" + clientId)
                        .header("Authorization", "Bearer " + trainerToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/tasks/client/" + clientId)
                        .header("Authorization", "Bearer " + trainerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Blocked\",\"category\":\"HABIT\",\"frequency\":\"DAILY\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Batch 3 fixes: data URI cap, non-destructive meal sync, task toggle dates, strict calculators, and real metrics")
    void testBatch3DataIntegrityValidationAndRealMetrics() throws Exception {
        String trainerToken = loginToken("trainer@fitness.com", "password123", "TRAINER");
        JsonNode clientReg = registerInvitedClient(trainerToken, "Batch3 Client", "batch3.client@test.com");
        String clientToken = clientReg.get("token").asText();
        long clientId = clientReg.get("id").asLong();

        // #16 Brand-new client has real "No activity yet" status (not hardcoded "Active today")
        mockMvc.perform(get("/api/trainer/clients?search=Batch3")
                        .header("Authorization", "Bearer " + trainerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].lastActive").value("No activity yet"));

        // #16 Trainer directory does not expose hardcoded 4.9 rating or synthetic reviewCount
        mockMvc.perform(get("/api/client/trainers?search=James")
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].rating").value(nullValue()))
                .andExpect(jsonPath("$.data[0].reviewCount").value(0));

        // #11 Oversized inline base64 data URI rejected cleanly (400)
        String oversizedDataUri = "data:image/png;base64," + "A".repeat(950);
        mockMvc.perform(post("/api/nutrition/meals")
                        .header("Authorization", "Bearer " + clientToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "mealType", "SNACK",
                                "name", "Huge Img Meal",
                                "calories", 250,
                                "imageUrl", oversizedDataUri
                        ))))
                .andExpect(status().isBadRequest());

        // #12 Mid-day meal plan sync preserves already-completed meals and timestamps without duplication
        String initialPlanMeals = "[{\"mealType\":\"BREAKFAST\",\"scheduledTime\":\"08:00 AM\",\"name\":\"Oats Bowl\",\"calories\":400,\"proteinGrams\":25,\"carbsGrams\":55,\"fatGrams\":10},{\"mealType\":\"LUNCH\",\"scheduledTime\":\"01:00 PM\",\"name\":\"Chicken Rice\",\"calories\":600,\"proteinGrams\":45,\"carbsGrams\":70,\"fatGrams\":12}]";
        mockMvc.perform(put("/api/nutrition/plan/client/" + clientId)
                        .header("Authorization", "Bearer " + trainerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "dailyCalories", 2200,
                                "proteinGrams", 150,
                                "carbsGrams", 220,
                                "fatGrams", 70,
                                "mealsJson", initialPlanMeals
                        ))))
                .andExpect(status().isOk());

        MvcResult initialMealsRes = mockMvc.perform(get("/api/nutrition/meals")
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(2)))
                .andReturn();
        long breakfastId = objectMapper.readTree(initialMealsRes.getResponse().getContentAsString())
                .get("data").get(0).get("id").asLong();

        MvcResult toggleMealRes = mockMvc.perform(post("/api/nutrition/meals/" + breakfastId + "/toggle")
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.isCompleted").value(true))
                .andReturn();
        String originalCompletedAt = objectMapper.readTree(toggleMealRes.getResponse().getContentAsString())
                .get("data").get("completedAt").asText();

        String updatedPlanMeals = "[{\"mealType\":\"BREAKFAST\",\"scheduledTime\":\"08:00 AM\",\"name\":\"Oats Bowl\",\"calories\":420,\"proteinGrams\":28,\"carbsGrams\":56,\"fatGrams\":10},{\"mealType\":\"LUNCH\",\"scheduledTime\":\"01:30 PM\",\"name\":\"Paneer Wrap\",\"calories\":580,\"proteinGrams\":35,\"carbsGrams\":55,\"fatGrams\":18}]";
        mockMvc.perform(put("/api/nutrition/plan/client/" + clientId)
                        .header("Authorization", "Bearer " + trainerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "dailyCalories", 2200,
                                "proteinGrams", 150,
                                "carbsGrams", 220,
                                "fatGrams", 70,
                                "mealsJson", updatedPlanMeals
                        ))))
                .andExpect(status().isOk());

        MvcResult updatedMealsRes = mockMvc.perform(get("/api/nutrition/meals")
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(2)))
                .andExpect(jsonPath("$.data[0].id").value(breakfastId))
                .andExpect(jsonPath("$.data[0].name").value("Oats Bowl"))
                .andExpect(jsonPath("$.data[0].isCompleted").value(true))
                .andExpect(jsonPath("$.data[0].completedAt").isNotEmpty())
                .andExpect(jsonPath("$.data[1].name").value("Paneer Wrap"))
                .andExpect(jsonPath("$.data[1].isCompleted").value(false))
                .andReturn();
        String preservedCompletedAt = objectMapper.readTree(updatedMealsRes.getResponse().getContentAsString())
                .get("data").get(0).get("completedAt").asText();
        assertEquals(
                java.time.LocalDateTime.parse(originalCompletedAt).truncatedTo(java.time.temporal.ChronoUnit.SECONDS),
                java.time.LocalDateTime.parse(preservedCompletedAt).truncatedTo(java.time.temporal.ChronoUnit.SECONDS)
        );

        // #13 Task toggle rejects future date and pre-creation date
        MvcResult taskRes = mockMvc.perform(post("/api/tasks/client/" + clientId)
                        .header("Authorization", "Bearer " + trainerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "Daily Mobility",
                                "category", "HABIT",
                                "frequency", "DAILY"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        long taskId = objectMapper.readTree(taskRes.getResponse().getContentAsString())
                .get("data").get("id").asLong();

        LocalDate futureDate = LocalDate.now().plusDays(2);
        LocalDate preCreationDate = LocalDate.now().minusDays(5);
        mockMvc.perform(post("/api/tasks/" + taskId + "/toggle?date=" + futureDate)
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isBadRequest());
        mockMvc.perform(post("/api/tasks/" + taskId + "/toggle?date=" + preCreationDate)
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isBadRequest());

        // Completing today updates trainer's lastActive to "Active today"
        mockMvc.perform(post("/api/client/tasks/" + taskId + "/toggle")
                        .header("Authorization", "Bearer " + clientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.completed").value(true));

        mockMvc.perform(get("/api/trainer/clients?search=Batch3")
                        .header("Authorization", "Bearer " + trainerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].lastActive").value("Active today"));

        // #14 Calculator API strictly rejects invalid gender and activityLevel
        mockMvc.perform(post("/api/client/calculators/bmr")
                        .header("Authorization", "Bearer " + clientToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"heightCm\":175,\"weightKg\":75,\"age\":26,\"gender\":\"INVALID\"}"))
                .andExpect(status().isBadRequest());
        mockMvc.perform(post("/api/client/calculators/tdee")
                        .header("Authorization", "Bearer " + clientToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"heightCm\":175,\"weightKg\":75,\"age\":26,\"gender\":\"MALE\",\"activityLevel\":\"EXTREME_X\"}"))
                .andExpect(status().isBadRequest());
    }
}
