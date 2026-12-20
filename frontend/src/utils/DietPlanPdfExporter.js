import jsPDF from 'jspdf';

/**
 * Generates and downloads a clean, professional PDF for a client's diet & macro plan.
 * Pure vector generation ensures crisp typography, instant export, and zero CORS canvas issues.
 */
export function exportDietPlanToPdf({ plan, clientName, trainerName, meals = [] }) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  // --- BRAND HEADER ---
  // Dark header banner
  doc.setFillColor(15, 18, 26); // #0F121A
  doc.roundedRect(margin, y, contentWidth, 24, 3, 3, 'F');

  // Accent lime strip
  doc.setFillColor(204, 255, 0); // #CCFF00
  doc.rect(margin, y, 4, 24, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('TRAINERS HELP', margin + 10, y + 10);

  doc.setFontSize(9);
  doc.setTextColor(204, 255, 0);
  doc.text('PERSONALIZED DIET & MACRO PLAN', margin + 10, y + 16);

  // Date on the right
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(160, 165, 185);
  doc.text(`Prescribed: ${dateStr}`, pageWidth - margin - 6, y + 13, { align: 'right' });

  y += 30;

  // --- PLAN TITLE & COACH INFO ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(20, 24, 35);
  const planTitle = plan?.planTitle || 'Customized Nutrition & Macro Prescription';
  doc.text(planTitle, margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(80, 85, 105);
  doc.text(`Client: ${clientName || 'Client'}`, margin, y);
  doc.text(`Assigned by: Coach ${trainerName || plan?.trainerName || 'Head Coach'}`, pageWidth / 2, y);
  y += 8;

  // --- TARGET MACROS BANNER (4 Cards) ---
  const cardWidth = (contentWidth - 9) / 4;
  const cardHeight = 18;

  const macroStats = [
    { label: 'DAILY CALORIES', value: `${plan?.dailyCalories ?? 2400} kcal`, color: [30, 41, 59], textColor: [204, 255, 0] },
    { label: 'PROTEIN TARGET', value: `${plan?.proteinGrams ?? 160} g`, color: [236, 253, 243], textColor: [22, 101, 52] },
    { label: 'CARBS TARGET', value: `${plan?.carbsGrams ?? 250} g`, color: [254, 243, 199], textColor: [180, 83, 9] },
    { label: 'HEALTHY FATS', value: `${plan?.fatGrams ?? 75} g`, color: [243, 232, 255], textColor: [107, 33, 168] },
  ];

  macroStats.forEach((stat, idx) => {
    const cardX = margin + idx * (cardWidth + 3);
    doc.setFillColor(stat.color[0], stat.color[1], stat.color[2]);
    doc.roundedRect(cardX, y, cardWidth, cardHeight, 2, 2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(stat.textColor[0], stat.textColor[1], stat.textColor[2]);
    doc.text(stat.label, cardX + cardWidth / 2, y + 6, { align: 'center' });

    doc.setFontSize(11);
    doc.text(stat.value, cardX + cardWidth / 2, y + 13, { align: 'center' });
  });

  y += cardHeight + 8;

  // --- COACH GUIDELINES SECTION ---
  if (plan?.guidelines && plan.guidelines.trim().length > 0) {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);

    const guidelinesLines = doc.splitTextToSize(plan.guidelines.trim(), contentWidth - 10);
    const boxHeight = Math.max(16, guidelinesLines.length * 4.5 + 10);

    doc.roundedRect(margin, y, contentWidth, boxHeight, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text('Coach Instructions & Nutritional Guidelines:', margin + 4, y + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(guidelinesLines, margin + 4, y + 11);

    y += boxHeight + 8;
  }

  // --- SCHEDULED MEAL PLAN TABLE ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('Daily Meal Schedule & Food Prescriptions', margin, y);
  y += 5;

  // Table header
  const thHeight = 8;
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, y, contentWidth, thHeight, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text('TIME', margin + 3, y + 5.5);
  doc.text('MEAL TYPE & NAME', margin + 26, y + 5.5);
  doc.text('PRESCRIBED FOOD ITEMS / INGREDIENTS', margin + 82, y + 5.5);
  doc.text('CALORIES / MACROS', pageWidth - margin - 3, y + 5.5, { align: 'right' });

  y += thHeight;

  // Parse meals if meals array is empty but mealsJson exists
  let mealItems = meals;
  if ((!mealItems || mealItems.length === 0) && plan?.mealsJson) {
    try {
      mealItems = JSON.parse(plan.mealsJson);
    } catch {
      mealItems = [];
    }
  }

  if (mealItems.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('No scheduled meals added yet.', margin + 3, y + 10);
    y += 16;
  } else {
    mealItems.forEach((meal, i) => {
      // Check page break
      if (y > pageHeight - 35) {
        doc.addPage();
        y = margin;
      }

      const isEven = i % 2 === 0;
      doc.setFillColor(isEven ? 255 : 248, isEven ? 255 : 250, isEven ? 255 : 252);
      
      const foodText = meal.foodItems || 'As directed by coach';
      const foodLines = doc.splitTextToSize(foodText, 62);
      const rowHeight = Math.max(14, foodLines.length * 4 + 7);

      doc.rect(margin, y, contentWidth, rowHeight, 'F');
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y + rowHeight, margin + contentWidth, y + rowHeight);

      // Scheduled time
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      doc.text(meal.scheduledTime || '--:--', margin + 3, y + 6);

      // Meal Type & Name
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(30, 41, 59);
      const mealTypeBadge = (meal.mealType || 'MEAL').toUpperCase();
      doc.text(mealTypeBadge, margin + 26, y + 5.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      const mealNameLines = doc.splitTextToSize(meal.name || 'Meal', 52);
      doc.text(mealNameLines, margin + 26, y + 10);

      // Food items
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(51, 65, 85);
      doc.text(foodLines, margin + 82, y + 6);

      // Calories & Macros
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(217, 119, 6);
      doc.text(`${meal.calories || 0} kcal`, pageWidth - margin - 3, y + 5.5, { align: 'right' });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      const macroSummary = `P: ${meal.proteinGrams || 0}g | C: ${meal.carbsGrams || 0}g | F: ${meal.fatGrams || 0}g`;
      doc.text(macroSummary, pageWidth - margin - 3, y + 10, { align: 'right' });

      y += rowHeight;
    });
  }

  // --- FOOTER & SIGN-OFF ---
  y += 10;
  if (y > pageHeight - 25) {
    doc.addPage();
    y = margin;
  }

  doc.setDrawColor(204, 255, 0);
  doc.setLineWidth(0.8);
  doc.line(margin, y, margin + contentWidth, y);
  y += 5;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    'This diet and macronutrient schedule is designed exclusively for the named client by their certified trainer on Trainers Help.',
    margin,
    y
  );
  doc.text(
    'Track your compliance and mark meals in real-time inside your client portal.',
    margin,
    y + 4
  );

  // Trigger download
  const safeTitle = (plan?.planTitle || 'Diet-Plan').replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`${safeTitle}_${clientName ? clientName.replace(/\s+/g, '_') : 'Client'}.pdf`);
}
