package com.trainershelp.config;

import com.trainershelp.entity.*;
import com.trainershelp.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final TrainerProfileRepository trainerProfileRepository;
    private final ClientProfileRepository clientProfileRepository;
    private final TrainerClientRelationRepository relationRepository;
    private final ClientInvitationRepository invitationRepository;
    private final TaskRepository taskRepository;
    private final TaskCompletionRepository completionRepository;
    private final NutritionPlanRepository nutritionPlanRepository;
    private final RecipeRepository recipeRepository;
    private final MealLogRepository mealLogRepository;
    private final CalculationHistoryRepository calculationHistoryRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.enabled:true}")
    private boolean seedEnabled;

    @Value("${app.seed.reset-demo:false}")
    private boolean resetDemo;

    public DataInitializer(UserRepository userRepository,
                           TrainerProfileRepository trainerProfileRepository,
                           ClientProfileRepository clientProfileRepository,
                           TrainerClientRelationRepository relationRepository,
                           ClientInvitationRepository invitationRepository,
                           TaskRepository taskRepository,
                           TaskCompletionRepository completionRepository,
                           NutritionPlanRepository nutritionPlanRepository,
                           RecipeRepository recipeRepository,
                           MealLogRepository mealLogRepository,
                           CalculationHistoryRepository calculationHistoryRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.trainerProfileRepository = trainerProfileRepository;
        this.clientProfileRepository = clientProfileRepository;
        this.relationRepository = relationRepository;
        this.invitationRepository = invitationRepository;
        this.taskRepository = taskRepository;
        this.completionRepository = completionRepository;
        this.nutritionPlanRepository = nutritionPlanRepository;
        this.recipeRepository = recipeRepository;
        this.mealLogRepository = mealLogRepository;
        this.calculationHistoryRepository = calculationHistoryRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled) {
            return;
        }

        long totalUsers = userRepository.count();

        if (resetDemo) {
            log.info("Resetting demo database to 1 Trainer and 1 Client...");
            calculationHistoryRepository.deleteAllInBatch();
            mealLogRepository.deleteAllInBatch();
            completionRepository.deleteAllInBatch();
            taskRepository.deleteAllInBatch();
            nutritionPlanRepository.deleteAllInBatch();
            relationRepository.deleteAllInBatch();
            invitationRepository.deleteAllInBatch();
            trainerProfileRepository.deleteAllInBatch();
            clientProfileRepository.deleteAllInBatch();
            recipeRepository.deleteAllInBatch();
            userRepository.deleteAllInBatch();

            seedStrictOneTrainerAndOneClient();
            log.info("Freshly seeded 1 Trainer (trainer@fitness.com) and 1 Client (client@fitness.com)");
            return;
        }

        if (totalUsers == 0) {
            seedStrictOneTrainerAndOneClient();
            log.info("Seeded initial demo accounts: trainer@fitness.com and client@fitness.com");
        }
    }

    private void seedStrictOneTrainerAndOneClient() {
        // 1. Create strictly ONE Trainer: James Carter
        User trainer = new User(
                "trainer@fitness.com",
                passwordEncoder.encode("password123"),
                "James Carter",
                Role.TRAINER,
                "https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=300&auto=format&fit=crop&q=80"
        );
        trainer = userRepository.save(trainer);

        TrainerProfile trainerProfile = new TrainerProfile(
                trainer,
                "Passionate about helping you build sustainable habits, master strength training, and live a healthier, high-energy life.",
                "B.S. Exercise Physiology, CSCS, ACE Master Trainer",
                8,
                "Weight Loss, Muscle Gain, Strength, HIIT",
                BigDecimal.valueOf(500.00),
                BigDecimal.valueOf(5000.00)
        );
        trainerProfile.setSessionPlansJson("[{\"id\":\"plan-1\",\"name\":\"Single 1-on-1 Session\",\"price\":750,\"billingPeriod\":\"Per Session\",\"features\":[\"60-minute intensive workout\",\"Form correction & technique guidance\",\"Custom workout log\"]},{\"id\":\"plan-2\",\"name\":\"Monthly Coaching & Habit Package\",\"price\":5000,\"billingPeriod\":\"Per Month\",\"features\":[\"12 coaching sessions\",\"Daily habit & task tracking\",\"Personalized macro & calorie targets\",\"Weekly progress review\"]},{\"id\":\"plan-3\",\"name\":\"12-Week Transformation Accelerator\",\"price\":12000,\"billingPeriod\":\"3 Months\",\"features\":[\"36 comprehensive sessions\",\"Complete body recomposition plan\",\"Custom recipe recommendations\",\"Priority coaching support\"]}]");
        trainerProfile.setTransformationsJson("[{\"id\":\"trans-1\",\"clientName\":\"Rohan Sharma\",\"duration\":\"4 Months\",\"achievement\":\"Lost 14 kg & reduced body fat from 28% to 15%\",\"story\":\"I used to struggle with consistency and energy crashes. Coach James built a sustainable habit system that fit my schedule. I lost 14 kg and gained lifelong healthy habits!\",\"beforeImageUrl\":\"https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400&auto=format&fit=crop&q=80\",\"afterImageUrl\":\"https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=400&auto=format&fit=crop&q=80\"},{\"id\":\"trans-2\",\"clientName\":\"Priya Mehta\",\"duration\":\"12 Weeks\",\"achievement\":\"Gained 5 kg lean muscle & reversed chronic back pain\",\"story\":\"With targeted core work and progressive strength training, my posture completely corrected and I feel stronger and more energetic than ever.\",\"beforeImageUrl\":\"https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&auto=format&fit=crop&q=80\",\"afterImageUrl\":\"https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80\"}]");
        trainerProfileRepository.save(trainerProfile);

        // 2. Create strictly ONE Client: Alex Morgan
        User client = new User(
                "client@fitness.com",
                passwordEncoder.encode("password123"),
                "Alex Morgan",
                Role.CLIENT,
                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80"
        );
        client = userRepository.save(client);

        ClientProfile clientProfile = new ClientProfile(
                client,
                "+91 9876543210",
                LocalDate.of(1998, 5, 14),
                "Muscle Gain & 80% Weekly Consistency",
                175.0,
                74.0,
                "MALE"
        );
        clientProfileRepository.save(clientProfile);

        // Connect Alex to James Carter
        TrainerClientRelation relation = new TrainerClientRelation(trainer, client, "ACTIVE");
        relationRepository.save(relation);

        // 3. Seed Tasks for Alex
        Task t1 = new Task(
                trainer,
                client,
                "Push Day Workout",
                "Duration: 60-75 minutes | Sets: 3-4 per exercise | Rest: 60-120 seconds\n\n1. Chest Exercises:\n• Barbell Bench Press: 3 sets x 8-10 reps\n• Incline Dumbbell Press: 3 sets x 10-12 reps\n• Cable Chest Fly: 3 sets x 12-15 reps\n\n2. Shoulders Exercises:\n• Overhead Dumbbell Press: 3 sets x 8-10 reps\n• Lateral Dumbbell Raises: 4 sets x 12-15 reps\n\n3. Triceps Exercises:\n• Rope Cable Pushdowns: 3 sets x 12-15 reps\n• Overhead Tricep Extension: 3 sets x 10-12 reps",
                TaskCategory.WORKOUT,
                TaskFrequency.DAILY,
                "MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY,SATURDAY,SUNDAY"
        );
        Task t2 = new Task(trainer, client, "Drink 3 Litres of Water", "Stay hydrated across morning, workout, and evening", TaskCategory.WATER, TaskFrequency.DAILY, "MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY,SATURDAY,SUNDAY");
        Task t3 = new Task(trainer, client, "Walk 8,000 Steps", "Daily movement, post-meal walks", TaskCategory.STEPS, TaskFrequency.DAILY, "MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY,SATURDAY,SUNDAY");
        Task t4 = new Task(trainer, client, "Sleep Before 11 PM", "Optimal recovery with at least 7.5 hours rest", TaskCategory.SLEEP, TaskFrequency.DAILY, "MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY,SATURDAY,SUNDAY");
        Task t5 = new Task(trainer, client, "Hit 160g Protein Goal", "Focus on lean meats, eggs, whey, or tofu", TaskCategory.NUTRITION, TaskFrequency.DAILY, "MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY,SATURDAY,SUNDAY");

        List<Task> savedTasks = taskRepository.saveAll(List.of(t1, t2, t3, t4, t5));

        // 4. Seed Past 7-Day Completions for Alex (~80% Consistency)
        LocalDate today = LocalDate.now();
        for (int i = 6; i >= 1; i--) {
            LocalDate date = today.minusDays(i);
            completionRepository.save(new TaskCompletion(savedTasks.get(0), client, date));
            completionRepository.save(new TaskCompletion(savedTasks.get(1), client, date));
            if (i % 2 == 0) {
                completionRepository.save(new TaskCompletion(savedTasks.get(2), client, date));
            }
            completionRepository.save(new TaskCompletion(savedTasks.get(3), client, date));
            completionRepository.save(new TaskCompletion(savedTasks.get(4), client, date));
        }

        // Today's completions (Water and Sleep done)
        TaskCompletion tcWater = new TaskCompletion(savedTasks.get(1), client, today);
        tcWater.setCompletedAt(LocalDateTime.now().minusHours(2));
        completionRepository.save(tcWater);

        TaskCompletion tcSleep = new TaskCompletion(savedTasks.get(3), client, today);
        tcSleep.setCompletedAt(LocalDateTime.now().minusHours(5));
        completionRepository.save(tcSleep);

        // 5. Seed Nutrition Plan for Alex
        NutritionPlan nutritionPlan = new NutritionPlan(client, trainer, 2400, 160, 250, 80);
        nutritionPlan.setPlanTitle("High Performance Lean Muscle & Recomposition");
        nutritionPlan.setGuidelines("1. Hydration: Drink at least 3.5 Litres of water spaced evenly throughout the day.\n2. Meal Cadence: Space meals approximately 3 to 4 hours apart for steady nitrogen balance.\n3. Peri-Workout: Take Whey Protein Isolate within 45 minutes post-workout.\n4. Sleep hygiene: No high-glycemic carbohydrates or caffeine after 8:30 PM.");
        nutritionPlan.setMealsJson("[{\"id\":1,\"mealType\":\"BREAKFAST\",\"scheduledTime\":\"08:00 AM\",\"name\":\"High Protein Oats & Berries\",\"foodItems\":\"80g Rolled Oats, 1 Scoop Whey Isolate, 100g Fresh Blueberries, 15g Crushed Almonds, 200ml Almond Milk\",\"calories\":520,\"proteinGrams\":42,\"carbsGrams\":65,\"fatGrams\":12,\"imageUrl\":\"https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=400\"},{\"id\":2,\"mealType\":\"LUNCH\",\"scheduledTime\":\"01:00 PM\",\"name\":\"Grilled Chicken Breast & Herb Quinoa\",\"foodItems\":\"180g Grilled Herb Chicken Breast, 150g Cooked Tri-color Quinoa, 100g Steamed Broccoli, 1 tbsp Extra Virgin Olive Oil\",\"calories\":680,\"proteinGrams\":58,\"carbsGrams\":55,\"fatGrams\":18,\"imageUrl\":\"https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400\"},{\"id\":3,\"mealType\":\"SNACK\",\"scheduledTime\":\"04:30 PM\",\"name\":\"Greek Yogurt & Mixed Nut Parfait\",\"foodItems\":\"200g 0% Greek Yogurt, 1 tbsp Organic Chia Seeds, 20g Mixed Walnuts & Pumpkin Seeds, Dash of Cinnamon\",\"calories\":380,\"proteinGrams\":26,\"carbsGrams\":28,\"fatGrams\":16,\"imageUrl\":\"https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400\"},{\"id\":4,\"mealType\":\"DINNER\",\"scheduledTime\":\"08:00 PM\",\"name\":\"Pan-Seared Salmon & Sweet Potato\",\"foodItems\":\"170g Pan-seared Wild Salmon Fillet, 200g Roasted Sweet Potato Wedges, Grilled Asparagus Spears with Lemon Zest\",\"calories\":720,\"proteinGrams\":50,\"carbsGrams\":62,\"fatGrams\":24,\"imageUrl\":\"https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400\"}]");
        nutritionPlanRepository.save(nutritionPlan);

        // 6. Seed Delicious Recipes
        Recipe r1 = new Recipe(
                "Oatmeal with Fresh Berries",
                "Warm wholesome rolled oats topped with blueberries, chia seeds, and raw honey for clean sustained energy.",
                "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=500&auto=format&fit=crop&q=80",
                450, 18, 65, 12,
                RecipeCategory.BREAKFAST, 10,
                "[\"1 cup rolled oats\", \"1.5 cups almond milk\", \"1/2 cup fresh blueberries\", \"1 tbsp chia seeds\", \"1 tbsp honey\"]",
                "[\"Simmer oats in almond milk for 6 minutes until creamy.\", \"Top with fresh berries, chia seeds, and drizzle honey.\", \"Serve immediately warm.\"]"
        );

        Recipe r2 = new Recipe(
                "Grilled Chicken & Quinoa Bowl",
                "Herb-marinated chicken breast served over fluffy tri-color quinoa, baby spinach, and roasted cherry tomatoes.",
                "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=80",
                650, 52, 55, 18,
                RecipeCategory.LUNCH, 25,
                "[\"200g chicken breast\", \"1 cup cooked quinoa\", \"1 cup baby spinach\", \"1/2 cup cherry tomatoes\", \"1 tbsp olive oil\", \"Lemon & herbs\"]",
                "[\"Grill marinated chicken breast for 6-7 mins per side until internal temp reaches 74°C.\", \"Warm quinoa and toss with fresh spinach and halved tomatoes.\", \"Slice chicken and arrange over quinoa bowl.\"]"
        );

        Recipe r3 = new Recipe(
                "Crispy Salmon with Asparagus",
                "Pan-seared Atlantic salmon fillet with garlic butter roasted asparagus spears and sweet potato mash.",
                "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=500&auto=format&fit=crop&q=80",
                750, 48, 42, 34,
                RecipeCategory.DINNER, 20,
                "[\"220g salmon fillet\", \"1 bunch fresh asparagus\", \"1 medium roasted sweet potato\", \"1 tbsp grass-fed butter\", \"Minced garlic & dill\"]",
                "[\"Sear salmon skin-side down in a hot skillet for 4 mins, flip and cook 3 mins.\", \"Roast asparagus with garlic butter in the same pan for 4 mins.\", \"Plate alongside mashed sweet potato.\"]"
        );

        Recipe r4 = new Recipe(
                "Greek Yogurt Protein Bowl",
                "High-protein 0% fat Greek yogurt topped with crushed almonds, dark cacao nibs, and sliced strawberries.",
                "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=500&auto=format&fit=crop&q=80",
                320, 28, 24, 8,
                RecipeCategory.SNACK, 5,
                "[\"250g plain Greek yogurt\", \"1 scoop vanilla whey (optional)\", \"10 crushed raw almonds\", \"1 tsp dark cacao nibs\", \"Handful sliced strawberries\"]",
                "[\"Whisk yogurt with vanilla protein until smooth.\", \"Garnish with almonds, strawberries, and cacao nibs.\"]"
        );

        recipeRepository.saveAll(List.of(r1, r2, r3, r4));

        // 7. Active Sample Invitation
        ClientInvitation sampleInvite = new ClientInvitation(
                trainer,
                "INVITE-SAMPLE-2026",
                null,
                LocalDateTime.now().plusDays(30)
        );
        invitationRepository.save(sampleInvite);

        // 8. Seed Historical Fitness Calculations for Alex (for History & Trend Comparisons)
        LocalDateTime monthAgo = LocalDateTime.now().minusDays(30);
        LocalDateTime twoWeeksAgo = LocalDateTime.now().minusDays(14);

        CalculationHistory h1 = new CalculationHistory(
                client,
                "BMI",
                25.1,
                "Overweight",
                "Height: 175.0 cm, Weight: 77.0 kg",
                "{\"healthyMin\":56.7,\"healthyMax\":76.3,\"category\":\"Overweight\"}",
                monthAgo
        );
        CalculationHistory h2 = new CalculationHistory(
                client,
                "BMI",
                24.7,
                "Normal",
                "Height: 175.0 cm, Weight: 75.5 kg",
                "{\"healthyMin\":56.7,\"healthyMax\":76.3,\"category\":\"Normal\"}",
                twoWeeksAgo
        );
        CalculationHistory h3 = new CalculationHistory(
                client,
                "BMR",
                1714.0,
                "1714 kcal/day",
                "Weight: 75.5 kg, Height: 175.0 cm, Age: 28, Gender: MALE",
                "{\"restingCalories\":1714,\"formula\":\"Mifflin-St Jeor\"}",
                twoWeeksAgo
        );
        CalculationHistory h4 = new CalculationHistory(
                client,
                "TDEE",
                2657.0,
                "2657 kcal/day",
                "BMR: 1714 kcal, Activity: Moderately Active (3-5 days/week) (1.550x), Weight: 75.5 kg",
                "{\"maintenance\":2657,\"multiplier\":1.550,\"mildLoss\":2407,\"moderateLoss\":2157,\"mildGain\":2907,\"moderateGain\":3157}",
                twoWeeksAgo
        );
        calculationHistoryRepository.saveAll(List.of(h1, h2, h3, h4));
    }
}
