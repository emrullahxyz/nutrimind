import { describe, expect, it } from "vitest";
import { previewGoal, type GoalDraft } from "./OnboardingModal";

const adult = {
  name: "Ada",
  gender: "male",
  age: "35",
  heightCm: "175",
  weightKg: "75",
  pal: "inactive",
  primaryGoal: "weight_gain",
  targetWeightKg: "80",
  eligible: true,
  customKcal: null,
} satisfies GoalDraft;

describe("goal wizard preview", () => {
  it.each([
    { gender: null },
    { pal: null },
    { age: "" },
    { age: "18" },
    { age: "19.5" },
    { heightCm: "" },
    { heightCm: "Infinity" },
    { weightKg: "0" },
    { primaryGoal: null },
    { eligible: false },
  ] satisfies Partial<GoalDraft>[])("rejects incomplete or ineligible input %o", (incomplete) => {
    expect(previewGoal({ ...adult, ...incomplete })).toMatchObject({ ok: false });
  });

  it.each(["75", "70", "", "-1"])("rejects an invalid gain target of %s kg", (targetWeightKg) => {
    expect(previewGoal({ ...adult, targetWeightKg })).toMatchObject({ ok: false });
  });

  it("recalculates after going back and changing height or editing the daily target", () => {
    const initial = previewGoal(adult);
    expect(initial).toMatchObject({ ok: true, maintenanceKcal: 2569, nutrition: { kcal: 2826 } });
    const updated = previewGoal({ ...adult, heightCm: "180" });
    expect(updated).toMatchObject({ ok: true, maintenanceKcal: 2602, nutrition: { kcal: 2862 } });
    const edited = previewGoal({ ...adult, customKcal: "2954" });
    expect(edited).toMatchObject({ ok: true, nutrition: { kcal: 2954, fiber: 25 } });
    if (!initial.ok || !edited.ok) throw new Error("Expected two valid previews");
    for (const macro of ["protein", "carbs", "fat"] as const) {
      expect(initial.nutrition[macro]).not.toBe(edited.nutrition[macro]);
    }
    expect(previewGoal({ ...adult, customKcal: "2955" })).toMatchObject({
      ok: false,
      reason: "kcalRange",
    });
    expect(previewGoal({ ...adult, customKcal: "2500" })).toMatchObject({
      ok: false,
      reason: "kcalDirection",
    });
    expect(previewGoal({ ...adult, customKcal: "" })).toMatchObject({ ok: false });
  });

  it("requires no goal weight in maintenance mode", () => {
    const result = previewGoal({
      ...adult,
      primaryGoal: "maintenance",
      targetWeightKg: "",
      customKcal: "9999",
    });
    expect(result).toMatchObject({ ok: true, nutrition: { kcal: 2569 } });
    if (!result.ok) throw new Error("Expected a valid preview");
    expect(result.profile.targetWeightKg).toBeUndefined();
  });
});
