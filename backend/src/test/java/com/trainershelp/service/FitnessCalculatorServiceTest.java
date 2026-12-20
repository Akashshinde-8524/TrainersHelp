package com.trainershelp.service;

import com.trainershelp.dto.request.BmiCalculationRequest;
import com.trainershelp.dto.request.BmrCalculationRequest;
import com.trainershelp.dto.request.TdeeCalculationRequest;
import com.trainershelp.dto.response.BmiResultDto;
import com.trainershelp.dto.response.BmrResultDto;
import com.trainershelp.dto.response.TdeeResultDto;
import com.trainershelp.entity.CalculationHistory;
import com.trainershelp.entity.User;
import com.trainershelp.exception.BadRequestException;
import com.trainershelp.repository.CalculationHistoryRepository;
import com.trainershelp.repository.ClientProfileRepository;
import com.trainershelp.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FitnessCalculatorServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private ClientProfileRepository clientProfileRepository;

    @Mock
    private CalculationHistoryRepository historyRepository;

    @InjectMocks
    private FitnessCalculatorService calculatorService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = new User();
        sampleUser.setId(10L);
        sampleUser.setEmail("alex@fitness.com");
        sampleUser.setFullName("Alex Morgan");

        lenient().when(userRepository.findById(10L)).thenReturn(Optional.of(sampleUser));
    }

    @Test
    @DisplayName("BMI Formula: Alex Morgan 175cm 74kg -> BMI 24.2 (Normal)")
    void testCalculateBmi_NormalCategory() {
        BmiCalculationRequest request = new BmiCalculationRequest();
        request.setHeightCm(175.0);
        request.setWeightKg(74.0);

        BmiResultDto result = calculatorService.calculateBmi(10L, request);

        assertNotNull(result);
        assertEquals(24.2, result.getBmiValue(), 0.05);
        assertEquals("Normal", result.getCategory());
        assertEquals(56.7, result.getHealthyWeightMinKg(), 0.1);
        assertEquals(76.3, result.getHealthyWeightMaxKg(), 0.1);
        assertNotNull(result.getCalculatedAt());

        verify(historyRepository, times(1)).save(any(CalculationHistory.class));
    }

    @Test
    @DisplayName("BMI Formula: Underweight, Overweight, and Obesity classifications")
    void testCalculateBmi_AllCategories() {
        // Underweight (< 18.5)
        BmiCalculationRequest reqUnder = new BmiCalculationRequest();
        reqUnder.setHeightCm(170.0);
        reqUnder.setWeightKg(50.0);
        BmiResultDto resUnder = calculatorService.calculateBmi(10L, reqUnder);
        assertEquals(17.3, resUnder.getBmiValue(), 0.1);
        assertEquals("Underweight", resUnder.getCategory());

        // Overweight (25.0 - 29.9)
        BmiCalculationRequest reqOver = new BmiCalculationRequest();
        reqOver.setHeightCm(180.0);
        reqOver.setWeightKg(90.0);
        BmiResultDto resOver = calculatorService.calculateBmi(10L, reqOver);
        assertEquals(27.8, resOver.getBmiValue(), 0.1);
        assertEquals("Overweight", resOver.getCategory());

        // Obesity (>= 30.0)
        BmiCalculationRequest reqObese = new BmiCalculationRequest();
        reqObese.setHeightCm(165.0);
        reqObese.setWeightKg(85.0);
        BmiResultDto resObese = calculatorService.calculateBmi(10L, reqObese);
        assertEquals(31.2, resObese.getBmiValue(), 0.1);
        assertEquals("Obesity", resObese.getCategory());
    }

    @Test
    @DisplayName("BMR Formula: Mifflin-St Jeor Male (10*W + 6.25*H - 5*A + 5)")
    void testCalculateBmr_Male() {
        // Male: 75kg, 175cm, 25 years old
        // BMR = (10 * 75) + (6.25 * 175) - (5 * 25) + 5 = 750 + 1093.75 - 125 + 5 = 1723.75
        BmrCalculationRequest request = new BmrCalculationRequest();
        request.setHeightCm(175.0);
        request.setWeightKg(75.0);
        request.setAge(25);
        request.setGender("MALE");

        BmrResultDto result = calculatorService.calculateBmr(10L, request);

        assertNotNull(result);
        assertEquals(1723.8, result.getBmrValue(), 0.1);
        assertEquals(1724, result.getCaloriesAtRest());
        assertEquals("MALE", result.getGender());
        assertNotNull(result.getCalculatedAt());

        verify(historyRepository, times(1)).save(any(CalculationHistory.class));
    }

    @Test
    @DisplayName("BMR Formula: Mifflin-St Jeor Female (10*W + 6.25*H - 5*A - 161)")
    void testCalculateBmr_Female() {
        // Female: 60kg, 165cm, 30 years old
        // BMR = (10 * 60) + (6.25 * 165) - (5 * 30) - 161 = 600 + 1031.25 - 150 - 161 = 1320.25
        BmrCalculationRequest request = new BmrCalculationRequest();
        request.setHeightCm(165.0);
        request.setWeightKg(60.0);
        request.setAge(30);
        request.setGender("FEMALE");

        BmrResultDto result = calculatorService.calculateBmr(10L, request);

        assertNotNull(result);
        assertEquals(1320.3, result.getBmrValue(), 0.1);
        assertEquals(1320, result.getCaloriesAtRest());
        assertEquals("FEMALE", result.getGender());
    }

    @Test
    @DisplayName("TDEE Formula: Correct multipliers and sustainable caloric targets")
    void testCalculateTdee_ActivityLevelsAndSafeTargets() {
        TdeeCalculationRequest request = new TdeeCalculationRequest();
        request.setHeightCm(175.0);
        request.setWeightKg(75.0);
        request.setAge(25);
        request.setGender("MALE");
        request.setActivityLevel("MODERATE"); // 1.55 multiplier

        TdeeResultDto result = calculatorService.calculateTdee(10L, request);

        assertNotNull(result);
        assertEquals(1723.8, result.getBmrValue(), 0.1);
        assertEquals(1.55, result.getActivityMultiplier(), 0.001);
        // TDEE = 1723.75 * 1.55 = 2671.8125 -> 2671.8 (or rounded maintenance ~2672)
        assertEquals(2671.8, result.getTdeeValue(), 0.5);
        assertEquals(2672, result.getMaintenanceCalories(), 1);

        // Safe caloric targets: no aggressive -1000 deficits
        assertEquals(result.getMaintenanceCalories() - 250, result.getMildLossCalories());
        assertEquals(result.getMaintenanceCalories() - 500, result.getModerateLossCalories());
        assertEquals(result.getMaintenanceCalories() + 250, result.getMildGainCalories());
        assertEquals(result.getMaintenanceCalories() + 500, result.getModerateGainCalories());
    }

    @Test
    @DisplayName("Calculation History: Appends records without overwriting")
    void testHistoryPersistence_AppendOnly() {
        BmiCalculationRequest req1 = new BmiCalculationRequest();
        req1.setHeightCm(175.0);
        req1.setWeightKg(74.0);

        calculatorService.calculateBmi(10L, req1);

        BmiCalculationRequest req2 = new BmiCalculationRequest();
        req2.setHeightCm(175.0);
        req2.setWeightKg(72.0);

        calculatorService.calculateBmi(10L, req2);

        // Verify save was invoked twice with different BMI values
        ArgumentCaptor<CalculationHistory> captor = ArgumentCaptor.forClass(CalculationHistory.class);
        verify(historyRepository, times(2)).save(captor.capture());

        var savedItems = captor.getAllValues();
        assertEquals(2, savedItems.size());
        assertEquals("BMI", savedItems.get(0).getCalculatorType());
        assertEquals("BMI", savedItems.get(1).getCalculatorType());
        assertNotEquals(savedItems.get(0).getResultValue(), savedItems.get(1).getResultValue());
    }

    @Test
    @DisplayName("Strict validation: rejects invalid gender and invalid activity level instead of silently defaulting")
    void testStrictValidation_RejectsInvalidGenderAndActivityLevel() {
        BmrCalculationRequest badGenderBmr = new BmrCalculationRequest();
        badGenderBmr.setHeightCm(175.0);
        badGenderBmr.setWeightKg(75.0);
        badGenderBmr.setAge(25);
        badGenderBmr.setGender("UNKNOWN");
        assertThrows(BadRequestException.class, () -> calculatorService.calculateBmr(10L, badGenderBmr));

        TdeeCalculationRequest badActivityTdee = new TdeeCalculationRequest();
        badActivityTdee.setHeightCm(175.0);
        badActivityTdee.setWeightKg(75.0);
        badActivityTdee.setAge(25);
        badActivityTdee.setGender("MALE");
        badActivityTdee.setActivityLevel("SUPER_ATHLETE");
        assertThrows(BadRequestException.class, () -> calculatorService.calculateTdee(10L, badActivityTdee));
    }
}
