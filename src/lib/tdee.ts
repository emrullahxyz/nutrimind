import type { CoreNutrition } from "./nutrients";

// ============================================================================
// NutriMind — TDEE & BMR Hesaplama Lib
// Mifflin-St Jeor Formülü ile TDEE ve Makro Önerisi Türetme
// ============================================================================

export type Gender = "male" | "female";

export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "extra_active";

export type PrimaryGoal = "weight_loss" | "maintenance" | "weight_gain";

export interface UserProfileInput {
  name: string;
  gender: Gender;
  age: number;
  weightKg: number;
  heightCm: number;
  targetWeightKg: number;
  activityLevel: ActivityLevel;
  primaryGoal: PrimaryGoal;
}

export interface TDEECalculationResult {
  bmr: number;
  tdee: number;
  recommendedKcal: number;
  recommendedProtein: number;
  recommendedCarbs: number;
  recommendedFat: number;
  recommendedFiber: number;
}

// NOT: eskiden bu iki tabloda `title`/`desc` ALANLARI vardı ve TÜRKÇE metin
// taşıyorlardı — ama hiçbir yerden okunmuyorlardı (ölü kod): sihirbaz görünen
// metni `onboarding.activity.<key>.title` anahtarlarından alıyor. Buradan
// kaldırıldılar ki İngilizce arayüzde sessizce Türkçe görünmesinler.
export const ACTIVITY_LEVEL_LABELS: Record<ActivityLevel, { icon: string; multiplier: number }> = {
  sedentary: { icon: "🛋️", multiplier: 1.2 },
  light: { icon: "🚶", multiplier: 1.375 },
  moderate: { icon: "🏃", multiplier: 1.55 },
  active: { icon: "🏋️", multiplier: 1.725 },
  extra_active: { icon: "⚡", multiplier: 1.9 },
};

export const PRIMARY_GOAL_LABELS: Record<PrimaryGoal, { icon: string; kcalOffset: number }> = {
  weight_loss: { icon: "📉", kcalOffset: -500 },
  maintenance: { icon: "⚖️", kcalOffset: 0 },
  weight_gain: { icon: "📈", kcalOffset: 350 },
};

/**
 * Mifflin-St Jeor Formülü ile BMR & TDEE Hesaplar
 */
export function calculateTDEE(input: UserProfileInput): TDEECalculationResult {
  const { gender, age, weightKg, heightCm, activityLevel, primaryGoal } = input;

  // BMR (Mifflin-St Jeor)
  let bmr = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (gender === "male") {
    bmr += 5;
  } else {
    bmr -= 161;
  }
  bmr = Math.round(bmr);

  // TDEE
  const actMultiplier = ACTIVITY_LEVEL_LABELS[activityLevel]?.multiplier ?? 1.375;
  const tdee = Math.round(bmr * actMultiplier);

  // Recommended Kcal
  const goalOffset = PRIMARY_GOAL_LABELS[primaryGoal]?.kcalOffset ?? 0;
  const minKcal = gender === "male" ? 1400 : 1200;
  const recommendedKcal = Math.max(minKcal, Math.round(tdee + goalOffset));

  // Recommended Protein (Yaklaşık 2.0g per kg body weight)
  const proteinPerKg =
    primaryGoal === "weight_loss" ? 2.1 : primaryGoal === "weight_gain" ? 2.0 : 1.8;
  const recommendedProtein = Math.max(60, Math.round(weightKg * proteinPerKg));

  // Recommended Fat (Yaklaşık 0.9g per kg body weight)
  const recommendedFat = Math.max(40, Math.round(weightKg * 0.9));

  // Recommended Carbs (Kalan kaloriler karbonhidrata)
  const proteinKcal = recommendedProtein * 4;
  const fatKcal = recommendedFat * 9;
  const remainingKcal = Math.max(200, recommendedKcal - (proteinKcal + fatKcal));
  const recommendedCarbs = Math.max(50, Math.round(remainingKcal / 4));

  // Recommended Fiber (14g per 1000 kcal)
  const recommendedFiber = Math.max(25, Math.min(45, Math.round((recommendedKcal / 1000) * 14)));

  return {
    bmr,
    tdee,
    recommendedKcal,
    recommendedProtein,
    recommendedCarbs,
    recommendedFat,
    recommendedFiber,
  };
}

export type PalCategory = "inactive" | "low_active" | "active" | "very_active";

interface MaintenanceInput {
  gender: Gender;
  age: number;
  heightCm: number;
  weightKg: number;
  pal: PalCategory;
}

type CalculationFailure<Reason extends string> = { ok: false; reason: Reason };

const MIN_CALCULATED_KCAL = 1200;

export function isCalculatedEnergyInScope(kcal: number): boolean {
  return Number.isFinite(kcal) && kcal > MIN_CALCULATED_KCAL;
}

// NASEM 2023, Dietary Reference Intakes for Energy, table 5-16.
type EnergyCoefficients = readonly [constant: number, age: number, height: number, weight: number];
const ENERGY_COEFFICIENTS: Record<Gender, Record<PalCategory, EnergyCoefficients>> = {
  male: {
    inactive: [753.07, -10.83, 6.5, 14.1],
    low_active: [581.47, -10.83, 8.3, 14.94],
    active: [1004.82, -10.83, 6.52, 15.91],
    very_active: [-517.88, -10.83, 15.61, 19.11],
  },
  female: {
    inactive: [584.9, -7.01, 5.72, 11.71],
    low_active: [575.77, -7.01, 6.6, 12.14],
    active: [710.25, -7.01, 6.54, 12.34],
    very_active: [511.83, -7.01, 9.07, 12.56],
  },
};

function inRange(value: number | undefined, min: number, max: number): value is number {
  return typeof value === "number" && value >= min && value <= max;
}

export function estimateMaintenance({
  gender,
  age,
  heightCm,
  weightKg,
  pal,
}: MaintenanceInput):
  | { ok: true; kcalRaw: number; kcal: number }
  | CalculationFailure<"invalidInput" | "energyOutOfScope"> {
  if (
    (gender !== "male" && gender !== "female") ||
    !Object.prototype.hasOwnProperty.call(ENERGY_COEFFICIENTS[gender], pal) ||
    !Number.isInteger(age) ||
    !inRange(age, 19, 120) ||
    !inRange(heightCm, 100, 250) ||
    !inRange(weightKg, 25, 400)
  ) {
    return { ok: false, reason: "invalidInput" };
  }

  const [constant, ageCoefficient, heightCoefficient, weightCoefficient] =
    ENERGY_COEFFICIENTS[gender][pal];
  const kcalRaw =
    constant + ageCoefficient * age + heightCoefficient * heightCm + weightCoefficient * weightKg;
  const kcal = Math.round(kcalRaw);
  if (!isCalculatedEnergyInScope(kcalRaw) || !isCalculatedEnergyInScope(kcal)) {
    return { ok: false, reason: "energyOutOfScope" };
  }

  return { ok: true, kcalRaw, kcal };
}

interface GoalAdjustmentInput {
  mode: PrimaryGoal;
  heightCm: number;
  currentKg: number;
  targetKg?: number;
  maintenanceKcal: number;
  enteredKcal?: number;
}

export function validateGoalAdjustment({
  mode,
  heightCm,
  currentKg,
  targetKg,
  maintenanceKcal,
  enteredKcal,
}: GoalAdjustmentInput):
  | { ok: true; kcal: number }
  | CalculationFailure<
      "invalidInput" | "weightDirection" | "bmiOutOfScope" | "kcalDirection" | "kcalRange"
    > {
  if (
    (mode !== "maintenance" && mode !== "weight_loss" && mode !== "weight_gain") ||
    !inRange(heightCm, 100, 250) ||
    !inRange(currentKg, 25, 400) ||
    (mode !== "maintenance" && !inRange(targetKg, 25, 400))
  ) {
    return { ok: false, reason: "invalidInput" };
  }
  if (!Number.isInteger(maintenanceKcal) || !isCalculatedEnergyInScope(maintenanceKcal)) {
    return { ok: false, reason: "kcalRange" };
  }

  const heightSquared = (heightCm / 100) ** 2;
  const currentBmi = currentKg / heightSquared;
  if (currentBmi < 18.5) return { ok: false, reason: "bmiOutOfScope" };
  if (mode === "maintenance") return { ok: true, kcal: maintenanceKcal };

  if (targetKg === undefined) return { ok: false, reason: "invalidInput" };
  const losing = mode === "weight_loss";
  const direction = losing ? -1 : 1;
  if ((targetKg - currentKg) * direction <= 0) {
    return { ok: false, reason: "weightDirection" };
  }
  if (losing && (currentBmi < 25 || targetKg / heightSquared < 18.5)) {
    return { ok: false, reason: "bmiOutOfScope" };
  }
  const kcal =
    enteredKcal === undefined ? Math.round(maintenanceKcal * (losing ? 0.9 : 1.1)) : enteredKcal;
  const delta = kcal - maintenanceKcal;
  if (
    !Number.isInteger(kcal) ||
    !isCalculatedEnergyInScope(kcal) ||
    Math.abs(delta) > 0.15 * maintenanceKcal
  ) {
    return { ok: false, reason: "kcalRange" };
  }
  if (delta * direction <= 0) return { ok: false, reason: "kcalDirection" };
  return { ok: true, kcal };
}

function nearestStep(preferred: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, Math.round(preferred)));
}

export function suggestMacros(
  kcal: number,
  weightKg: number,
): { ok: true; nutrition: CoreNutrition } | CalculationFailure<"invalidInput" | "macroInfeasible"> {
  if (!Number.isFinite(kcal) || kcal <= 0 || !Number.isFinite(weightKg) || weightKg <= 0) {
    return { ok: false, reason: "invalidInput" };
  }

  // Allocate integer steps of 0.1 g. Per-step energies are 0.4, 0.4 and 0.9 kcal.
  const proteinMin = Math.ceil(10 * Math.max((kcal * 0.1) / 4, weightKg * 0.83));
  const proteinMax = Math.floor((10 * kcal * 0.2) / 4);
  const carbsMin = Math.ceil((10 * kcal * 0.45) / 4);
  const carbsMax = Math.floor((10 * kcal * 0.6) / 4);
  if (!Number.isSafeInteger(carbsMax) || proteinMin > proteinMax || carbsMin > carbsMax) {
    return { ok: false, reason: "macroInfeasible" };
  }

  const protein = nearestStep((10 * kcal * 0.15) / 4, proteinMin, proteinMax) / 10;
  const remainingKcal = kcal - protein * 4;
  const fatMin = Math.ceil((10 * Math.max(kcal * 0.2, remainingKcal - kcal * 0.6)) / 9);
  const fatMax = Math.floor((10 * Math.min(kcal * 0.35, remainingKcal - kcal * 0.45)) / 9);
  if (fatMin > fatMax) return { ok: false, reason: "macroInfeasible" };

  const fat = nearestStep((10 * kcal * 0.3) / 9, fatMin, fatMax) / 10;
  const carbs = nearestStep((10 * (remainingKcal - fat * 9)) / 4, carbsMin, carbsMax) / 10;
  if (Math.abs(kcal - 4 * protein - 4 * carbs - 9 * fat) > 1) {
    return { ok: false, reason: "macroInfeasible" };
  }

  return { ok: true, nutrition: { kcal, protein, carbs, fat, fiber: 25 } };
}
