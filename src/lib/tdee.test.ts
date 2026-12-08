import { describe, it, expect } from "vitest";
import {
  calculateTDEE,
  estimateMaintenance,
  isCalculatedEnergyInScope,
  suggestMacros,
  validateGoalAdjustment,
  type UserProfileInput,
} from "./tdee";

describe("calculateTDEE", () => {
  it("calculates BMR and TDEE correctly for males", () => {
    const input: UserProfileInput = {
      name: "Ahmet Yılmaz",
      gender: "male",
      age: 28,
      weightKg: 80,
      heightCm: 180,
      targetWeightKg: 75,
      activityLevel: "moderate", // multiplier 1.55
      primaryGoal: "weight_loss", // offset -500
    };

    const res = calculateTDEE(input);
    // BMR = (10*80) + (6.25*180) - (5*28) + 5 = 800 + 1125 - 140 + 5 = 1790
    expect(res.bmr).toBe(1790);
    // TDEE = Math.round(1790 * 1.55) = 2775
    expect(res.tdee).toBe(2775);
    // Kcal = 2775 - 500 = 2275
    expect(res.recommendedKcal).toBe(2275);
    // Protein = Math.round(80 * 2.1) = 168
    expect(res.recommendedProtein).toBe(168);
    // Fat = Math.round(80 * 0.9) = 72
    expect(res.recommendedFat).toBe(72);
    // Carbs = Math.round((2275 - (168*4 + 72*9)) / 4) = Math.round((2275 - (672 + 648)) / 4) = Math.round(955/4) = 239
    expect(res.recommendedCarbs).toBe(239);
  });

  it("calculates BMR and TDEE correctly for females", () => {
    const input: UserProfileInput = {
      name: "Ayşe Kaya",
      gender: "female",
      age: 25,
      weightKg: 60,
      heightCm: 165,
      targetWeightKg: 58,
      activityLevel: "light", // multiplier 1.375
      primaryGoal: "maintenance", // offset 0
    };

    const res = calculateTDEE(input);
    // BMR = (10*60) + (6.25*165) - (5*25) - 161 = 600 + 1031.25 - 125 - 161 = 1345.25 -> 1345
    expect(res.bmr).toBe(1345);
    // TDEE = Math.round(1345 * 1.375) = 1849
    expect(res.tdee).toBe(1849);
    expect(res.recommendedKcal).toBe(1849);
  });
});

describe("estimateMaintenance", () => {
  const adult = { gender: "male", age: 35, heightCm: 175, weightKg: 75, pal: "inactive" } as const;

  it.each([
    ["male", 35, 175, 75, "inactive", 2569.02],
    ["male", 35, 175, 75, "low_active", 2775.42],
    ["male", 35, 175, 75, "active", 2960.02],
    ["male", 35, 175, 75, "very_active", 3268.07],
    ["female", 22, 165, 63, "inactive", 2112.21],
    ["female", 22, 165, 63, "low_active", 2275.37],
    ["female", 22, 165, 63, "active", 2412.55],
    ["female", 22, 165, 63, "very_active", 2645.44],
  ] as const)(
    "fits %s age %i height %i weight %i activity %s",
    (gender, age, heightCm, weightKg, pal, expected) => {
      const result = estimateMaintenance({ gender, age, heightCm, weightKg, pal });
      expect(result).toMatchObject({ ok: true, kcal: Math.round(expected) });
      if (result.ok) expect(result.kcalRaw).toBeCloseTo(expected, 8);
    },
  );

  it.each([
    { age: 18 },
    { age: 19.5 },
    { age: 121 },
    { heightCm: 99 },
    { heightCm: 251 },
    { weightKg: 24 },
    { weightKg: 401 },
    { age: NaN },
    { heightCm: Infinity },
    { weightKg: -Infinity },
    { gender: undefined },
    { pal: undefined },
  ])("rejects invalid input %j", (change) => {
    expect(estimateMaintenance({ ...adult, ...change } as typeof adult)).toEqual({
      ok: false,
      reason: "invalidInput",
    });
  });

  it("accepts age 19", () => {
    expect(estimateMaintenance({ ...adult, age: 19 }).ok).toBe(true);
  });

  it("declines the 608.45 kcal estimate", () => {
    expect(
      estimateMaintenance({
        gender: "female",
        age: 120,
        heightCm: 100,
        weightKg: 25,
        pal: "inactive",
      }),
    ).toEqual({ ok: false, reason: "energyOutOfScope" });
  });

  it("declines an estimate above 1200 kcal that rounds to 1200", () => {
    expect(
      estimateMaintenance({
        gender: "female",
        age: 120,
        heightCm: 100,
        weightKg: 75.54,
        pal: "inactive",
      }),
    ).toEqual({ ok: false, reason: "energyOutOfScope" });
  });
});

describe("suggestMacros", () => {
  it("returns the reference allocation with one decimal place", () => {
    expect(suggestMacros(2275, 63)).toEqual({
      ok: true,
      nutrition: { kcal: 2275, protein: 85.3, carbs: 312.9, fat: 75.8, fiber: 25 },
    });
  });

  it.each([
    [1500, 90],
    [1501, 90.36],
    [2101, 100],
    [2826, 75],
    [1201, 25],
    [9000, 400],
  ])("fits the energy budget and shares at %i kcal and %i kg", (kcal, weightKg) => {
    const result = suggestMacros(kcal, weightKg);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const { protein, carbs, fat, fiber } = result.nutrition;
    for (const grams of [protein, carbs, fat]) {
      expect(grams * 10).toBeCloseTo(Math.round(grams * 10), 8);
    }
    const tolerance = 1e-8;
    expect(protein + tolerance).toBeGreaterThanOrEqual(weightKg * 0.83);
    expect((4 * protein) / kcal).toBeGreaterThanOrEqual(0.1 - tolerance);
    expect((4 * protein) / kcal).toBeLessThanOrEqual(0.2 + tolerance);
    expect((4 * carbs) / kcal).toBeGreaterThanOrEqual(0.45 - tolerance);
    expect((4 * carbs) / kcal).toBeLessThanOrEqual(0.6 + tolerance);
    expect((9 * fat) / kcal).toBeGreaterThanOrEqual(0.2 - tolerance);
    expect((9 * fat) / kcal).toBeLessThanOrEqual(0.35 + tolerance);
    expect(Math.abs(4 * protein + 4 * carbs + 9 * fat - kcal)).toBeLessThanOrEqual(1 + tolerance);
    expect(fiber).toBe(25);
  });

  it("declines protein requirements beyond the 20% limit", () => {
    expect(suggestMacros(1500, 100)).toEqual({ ok: false, reason: "macroInfeasible" });
  });

  it.each([
    [0, 75],
    [NaN, 75],
    [Infinity, 75],
    [2000, -1],
    [2000, NaN],
    [2000, Infinity],
  ])("rejects an invalid budget or weight (%s, %s)", (kcal, weightKg) => {
    expect(suggestMacros(kcal, weightKg)).toEqual({ ok: false, reason: "invalidInput" });
  });
});

describe("validateGoalAdjustment", () => {
  const gain = {
    mode: "weight_gain",
    heightCm: 175,
    currentKg: 75,
    targetKg: 80,
    maintenanceKcal: 2569,
  } as const;
  const loss = {
    mode: "weight_loss",
    heightCm: 200,
    currentKg: 100,
    targetKg: 74,
    maintenanceKcal: 2000,
  } as const;

  it("returns maintenance without a target weight", () => {
    expect(validateGoalAdjustment({ ...gain, mode: "maintenance", targetKg: undefined })).toEqual({
      ok: true,
      kcal: 2569,
    });
  });

  it("starts gain at 110% rounded to whole kcal", () => {
    expect(validateGoalAdjustment(gain)).toEqual({ ok: true, kcal: 2826 });
  });

  it.each([2954, 2570])("accepts %i kcal for gain", (enteredKcal) => {
    expect(validateGoalAdjustment({ ...gain, enteredKcal })).toEqual({
      ok: true,
      kcal: enteredKcal,
    });
  });

  it.each([2955, 2826.5, 1200, NaN, Infinity])("rejects invalid gain kcal %s", (enteredKcal) => {
    expect(validateGoalAdjustment({ ...gain, enteredKcal })).toEqual({
      ok: false,
      reason: "kcalRange",
    });
  });

  it.each([2500, 2569])("requires a strictly positive gain adjustment (%i kcal)", (enteredKcal) => {
    expect(validateGoalAdjustment({ ...gain, enteredKcal })).toEqual({
      ok: false,
      reason: "kcalDirection",
    });
  });

  it.each([74, 75])("requires a higher gain target (%i kg)", (targetKg) => {
    expect(validateGoalAdjustment({ ...gain, targetKg })).toEqual({
      ok: false,
      reason: "weightDirection",
    });
  });

  it.each([-1, 0, 24.9, 400.1, NaN, Infinity, undefined, ""])(
    "rejects invalid change target %s",
    (targetKg) => {
      expect(validateGoalAdjustment({ ...gain, targetKg: targetKg as number | undefined })).toEqual(
        { ok: false, reason: "invalidInput" },
      );
    },
  );

  it("rejects a gain recommendation for a current BMI below 18.5", () => {
    expect(validateGoalAdjustment({ ...gain, currentKg: 55 })).toEqual({
      ok: false,
      reason: "bmiOutOfScope",
    });
  });

  it("rejects a maintenance recommendation for a current BMI below 18.5", () => {
    expect(validateGoalAdjustment({ ...gain, mode: "maintenance", currentKg: 55 })).toEqual({
      ok: false,
      reason: "bmiOutOfScope",
    });
  });

  it("accepts loss at a current BMI of 25 and target BMI of 18.5", () => {
    expect(validateGoalAdjustment(loss)).toEqual({ ok: true, kcal: 1800 });
  });

  it.each([{ currentKg: 99.96 }, { targetKg: 73.96 }])(
    "rejects loss outside BMI limits %j",
    (change) => {
      expect(validateGoalAdjustment({ ...loss, ...change })).toEqual({
        ok: false,
        reason: "bmiOutOfScope",
      });
    },
  );

  it("declines an unviable starting recommendation without raising it", () => {
    expect(validateGoalAdjustment({ ...loss, maintenanceKcal: 1300 })).toEqual({
      ok: false,
      reason: "kcalRange",
    });
  });

  it.each([0, -1, NaN, Infinity, 1200])(
    "rejects invalid maintenance energy %s",
    (maintenanceKcal) => {
      expect(validateGoalAdjustment({ ...gain, mode: "maintenance", maintenanceKcal })).toEqual({
        ok: false,
        reason: "kcalRange",
      });
    },
  );

  it("fixes the previous calorie budget regression for the loss recommendation", () => {
    const result = estimateMaintenance({
      gender: "female",
      age: 40,
      heightCm: 150,
      weightKg: 100,
      pal: "inactive",
    });
    expect(result).toMatchObject({ ok: true, kcal: 2334 });
    if (!result.ok) return;
    expect(
      validateGoalAdjustment({
        mode: "weight_loss",
        heightCm: 150,
        currentKg: 100,
        targetKg: 85,
        maintenanceKcal: result.kcal,
      }),
    ).toEqual({ ok: true, kcal: 2101 });
  });

  it("fixes the previous loss recommendation in the wrong direction", () => {
    const result = estimateMaintenance({
      gender: "female",
      age: 65,
      heightCm: 145,
      weightKg: 45,
      pal: "inactive",
    });
    expect(result).toMatchObject({ ok: true, kcal: 1486 });
    if (!result.ok) return;
    expect(
      validateGoalAdjustment({
        mode: "weight_loss",
        heightCm: 145,
        currentKg: 45,
        targetKg: 40,
        maintenanceKcal: result.kcal,
      }),
    ).toEqual({ ok: false, reason: "bmiOutOfScope" });
  });
});

describe("isCalculatedEnergyInScope", () => {
  it.each([0, -20, NaN, Infinity, -Infinity, 1200])(
    "declines %s kcal before or after rounding",
    (kcal) => {
      expect(isCalculatedEnergyInScope(kcal)).toBe(false);
    },
  );

  it("accepts finite energy above the floor", () => {
    expect(isCalculatedEnergyInScope(1200.1)).toBe(true);
  });
});
