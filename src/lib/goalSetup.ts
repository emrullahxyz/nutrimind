import type { GoalConfig, GoalProfile } from "../types";
import type { AppData } from "./api";
import { DEFAULT_PROFILE_ID, DEFAULT_PROFILE_NAME, profileById } from "./goals";
import type { GoalSetupNutrition, GoalSetupProfileInput } from "./goalSetupTypes";

const SERVER_DEFAULT_GOALS = { kcal: 2600, protein: 145, carbs: 360, fat: 72, fiber: 30 };
const NUTRIENTS = ["kcal", "protein", "carbs", "fat", "fiber"] as const;

export function resolveGoalSetupTarget(
  goals: GoalConfig,
  selectedId?: string,
  resuming = false,
): GoalProfile | undefined {
  if (selectedId !== undefined) return profileById(goals, selectedId);
  if (
    goals.defaultProfileId !== DEFAULT_PROFILE_ID ||
    goals.profiles.length !== 1 ||
    Object.keys(goals.weekday).length !== 0 ||
    Object.keys(goals.overrides).length !== 0
  ) {
    return undefined;
  }

  const goal = goals.profiles[0];
  if (goal.id !== DEFAULT_PROFILE_ID || goal.name !== DEFAULT_PROFILE_NAME) return undefined;
  const hasDefaults =
    goal.energyMethod === undefined &&
    goal.exercisePolicy === undefined &&
    Object.keys(goal.nutrition).every((key) => NUTRIENTS.some((nutrient) => nutrient === key)) &&
    (NUTRIENTS.every((key) => goal.nutrition[key] === SERVER_DEFAULT_GOALS[key]) ||
      NUTRIENTS.every((key) => goal.nutrition[key] === 0));
  return resuming || hasDefaults ? goal : undefined;
}

export function needsGoalSetup({
  config,
  days,
  goals,
}: Pick<AppData, "config" | "days" | "goals">) {
  const profile = config.profile ?? {};
  return (
    profile.hasCompletedOnboarding !== true &&
    Object.keys(profile).every((key) => key === "hasCompletedOnboarding") &&
    Object.keys(days).length === 0 &&
    resolveGoalSetupTarget(goals) !== undefined
  );
}

function goalFields(goal: GoalProfile) {
  const { nutrition, energyMethod, exercisePolicy } = goal;
  const { kcal, protein, carbs, fat, fiber } = nutrition;
  return { kcal, protein, carbs, fat, fiber, energyMethod, exercisePolicy };
}

function matches(current: Record<string, unknown>, expected: Record<string, unknown>) {
  return Object.keys(expected).every((key) => current[key] === expected[key]);
}

/** A comparison snapshot of the fields the user will replace. */
export function sameGoalSetupValues(a: GoalProfile, b: GoalProfile) {
  return a.id === b.id && a.name === b.name && matches(goalFields(a), goalFields(b));
}

export function createGoalSetup(
  data: AppData,
  accountId: string,
  goalId: string,
  profile: GoalSetupProfileInput,
  nutrition: GoalSetupNutrition,
  oldProfile = data.config.profile ?? {},
) {
  const goal = profileById(data.goals, goalId);
  if (!goal) return undefined;
  const nextProfile = {
    ...setupProfileFields(profile),
    hasCompletedOnboarding: true,
    bmr: undefined,
    tdee: undefined,
    activityLevel: undefined,
  };
  return {
    accountId,
    goalId,
    beforeGoal: goalFields(goal),
    nextGoal: {
      ...nutrition,
      energyMethod: "nasem2023" as const,
      exercisePolicy: "included" as const,
    },
    beforeProfile: Object.fromEntries(
      Object.keys(nextProfile).map((field) => [field, oldProfile[field]]),
    ),
    nextProfile,
  };
}

export type GoalSetupIntent = NonNullable<ReturnType<typeof createGoalSetup>>;

export function canSaveSetupProfile(
  intent: GoalSetupIntent,
  profile: Record<string, unknown> = {},
) {
  return matches(profile, intent.beforeProfile) || matches(profile, intent.nextProfile);
}

interface GoalSetupActions {
  read: () => Promise<AppData>;
  goals: (goals: GoalConfig) => Promise<void>;
  profile: (profile: Record<string, unknown>) => Promise<void>;
}

function setupProfileFields(profile: GoalSetupProfileInput) {
  return { ...profile, targetWeightKg: profile.targetWeightKg };
}

export function sameGoalSetupSubmission(
  intent: GoalSetupIntent,
  profile: GoalSetupProfileInput,
  nutrition: GoalSetupNutrition,
) {
  return (
    matches(intent.nextProfile, setupProfileFields(profile)) && matches(intent.nextGoal, nutrition)
  );
}

export async function saveGoalSetup(
  intent: GoalSetupIntent,
  actions: GoalSetupActions,
  fresh?: AppData,
  automatic = false,
) {
  const selectedId = automatic ? undefined : intent.goalId;
  let data = fresh ?? (await actions.read());
  if (!canSaveSetupProfile(intent, data.config.profile)) {
    return { ok: false as const, conflict: "profile" as const, data };
  }
  let goal = resolveGoalSetupTarget(data.goals, selectedId, true);
  if (!goal) return { ok: false as const, conflict: "goal" as const, data };
  if (!matches(goalFields(goal), intent.nextGoal)) {
    if (!matches(goalFields(goal), intent.beforeGoal))
      return { ok: false as const, conflict: "goal" as const, data };
    const { energyMethod, exercisePolicy, ...nutrition } = intent.nextGoal;
    await actions.goals({
      ...data.goals,
      profiles: data.goals.profiles.map((profile) =>
        profile.id === intent.goalId
          ? {
              ...profile,
              energyMethod,
              exercisePolicy,
              nutrition: { ...profile.nutrition, ...nutrition },
            }
          : profile,
      ),
    });
    data = await actions.read();
    goal = resolveGoalSetupTarget(data.goals, selectedId, true);
    if (!goal || !matches(goalFields(goal), intent.nextGoal))
      return { ok: false as const, conflict: "goal" as const, data };
  }

  const profile = data.config.profile ?? {};
  if (!matches(profile, intent.nextProfile)) {
    if (!matches(profile, intent.beforeProfile)) {
      return { ok: false as const, conflict: "profile" as const, data };
    }
    await actions.profile({ ...profile, ...intent.nextProfile });
    data = await actions.read();
    goal = resolveGoalSetupTarget(data.goals, selectedId, true);
    if (!goal || !matches(goalFields(goal), intent.nextGoal)) {
      return { ok: false as const, conflict: "goal" as const, data };
    }
    if (!matches(data.config.profile ?? {}, intent.nextProfile)) {
      return { ok: false as const, conflict: "profile" as const, data };
    }
  }
  return { ok: true as const, data };
}
