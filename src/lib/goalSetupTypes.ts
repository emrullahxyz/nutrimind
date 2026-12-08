import type { Nutrition } from "../types";
import type { Gender, PalCategory, PrimaryGoal } from "./tdee";

export interface GoalSetupProfileInput {
  name: string;
  gender: Gender;
  age: number;
  weightKg: number;
  heightCm: number;
  pal: PalCategory;
  primaryGoal: PrimaryGoal;
  targetWeightKg?: number;
}

export type GoalSetupNutrition = Pick<Nutrition, "kcal" | "protein" | "carbs" | "fat" | "fiber">;
