import { describe, expect, it, vi } from "vitest";
import { singleProfileConfig } from "./goals";
import {
  createGoalSetup,
  needsGoalSetup,
  resolveGoalSetupTarget,
  saveGoalSetup,
} from "./goalSetup";
import type { AppData } from "./api";
import type { GoalSetupProfileInput } from "./goalSetupTypes";

const defaults = { kcal: 2600, protein: 145, carbs: 360, fat: 72, fiber: 30 };
const nutrition = { kcal: 2275, protein: 85.3, carbs: 312.9, fat: 75.8, fiber: 25 };
const profile: GoalSetupProfileInput = {
  age: 22,
  gender: "female",
  heightCm: 165,
  weightKg: 63,
  pal: "low_active",
  name: "Ada",
  primaryGoal: "maintenance",
};
function account(): AppData {
  return { goals: singleProfileConfig(defaults), aliases: [], days: {}, config: {} };
}
function actions(server: AppData) {
  return {
    read: vi.fn(async () => structuredClone(server)),
    goals: vi.fn(async (goals: AppData["goals"]) => {
      server.goals = goals;
    }),
    profile: vi.fn(async (value: Record<string, unknown>) => {
      server.config.profile = JSON.parse(JSON.stringify(value));
    }),
  };
}

describe("needsGoalSetup", () => {
  it("recognizes default and zero fallbacks, and bypasses configured accounts", () => {
    const data = account();
    expect(needsGoalSetup(data)).toBe(true);
    data.goals = singleProfileConfig({ kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });
    expect(needsGoalSetup(data)).toBe(true);
    data.goals.weekday[0] = "default";
    expect(needsGoalSetup(data)).toBe(false);
    data.goals.weekday = {};
    data.config.profile = { age: 23 };
    expect(needsGoalSetup(data)).toBe(false);
    delete data.config.profile;
    data.days["2026-12-08"] = [];
    expect(needsGoalSetup(data)).toBe(false);
  });
});

describe("resolveGoalSetupTarget", () => {
  it("requests a choice when the user's selected profile was deleted", () => {
    const { goals } = account();
    expect(resolveGoalSetupTarget(goals, "deleted")).toBeUndefined();
  });

  it("requests a choice when a second profile appears during automatic setup", () => {
    const { goals } = account();
    const [original] = goals.profiles;
    goals.profiles.push({ ...original, id: "training", name: "Gym" });

    expect(resolveGoalSetupTarget(goals)).toBeUndefined();
    expect(resolveGoalSetupTarget(goals, "training")).toEqual(goals.profiles[1]);
  });
});

describe("saveGoalSetup", () => {
  it("stops automatic setup before writing the profile if a goal profile is added", async () => {
    const server = account();
    const io = actions(server);
    const intent = createGoalSetup(server, "account", "default", profile, nutrition)!;
    io.goals.mockImplementationOnce(async (goals) => {
      server.goals = {
        ...goals,
        profiles: [...goals.profiles, { ...goals.profiles[0], id: "training" }],
      };
    });

    await expect(saveGoalSetup(intent, io, undefined, true)).resolves.toMatchObject({
      ok: false,
      conflict: "goal",
    });
    expect(io.profile).not.toHaveBeenCalled();
  });

  it("reconciles an unacknowledged goal write and merges fresh profile data", async () => {
    const server = account();
    const io = actions(server);
    const intent = createGoalSetup(server, "account", "default", profile, nutrition)!;
    io.goals.mockImplementationOnce(async (goals) => {
      server.goals = goals;
      throw new Error("refresh failed");
    });
    await expect(saveGoalSetup(intent, io)).rejects.toThrow("refresh failed");
    expect(io.profile).not.toHaveBeenCalled();
    server.config.profile = { unrelated: 5 };
    await expect(saveGoalSetup(intent, io)).resolves.toMatchObject({ ok: true });
    expect(io.goals).toHaveBeenCalledTimes(1);
    expect(server.config.profile).toMatchObject({
      name: "Ada",
      unrelated: 5,
      hasCompletedOnboarding: true,
    });
  });

  it("retries a missing profile write without reverting unrelated goals", async () => {
    const server = account();
    const io = actions(server);
    const intent = createGoalSetup(server, "account", "default", profile, nutrition)!;
    io.profile.mockRejectedValueOnce(new Error("network"));
    await expect(saveGoalSetup(intent, io)).rejects.toThrow("network");
    server.goals.profiles[0].nutrition.sodium = 2400;
    await expect(saveGoalSetup(intent, io)).resolves.toMatchObject({ ok: true });
    expect(io.goals).toHaveBeenCalledTimes(1);
    expect(server.goals.profiles[0].nutrition.sodium).toBe(2400);
  });

  it("reports diverging owned values before marking the profile complete", async () => {
    const server = account();
    const io = actions(server);
    const intent = createGoalSetup(server, "account", "default", profile, nutrition)!;
    server.goals = singleProfileConfig({ ...defaults, kcal: 1800 });
    await expect(saveGoalSetup(intent, io)).resolves.toMatchObject({ ok: false, data: server });
    expect(io.goals).not.toHaveBeenCalled();
    expect(io.profile).not.toHaveBeenCalled();
  });
});

describe("selected goal reconciliation", () => {
  it("preserves the schedule, profile names, and unrelated nutrients while replacing legacy estimates", async () => {
    const server = account();
    server.goals.profiles.push({
      id: "training",
      name: "Gym",
      nutrition: { ...defaults, sodium: 2400 },
    });
    server.goals.weekday[1] = "training";
    server.goals.overrides["2026-12-10"] = "default";
    server.config.profile = { bmr: 1600, tdee: 2700, activityLevel: "moderate", timezone: "UTC" };
    const io = actions(server);
    const intent = createGoalSetup(server, "account", "training", profile, nutrition)!;

    await expect(saveGoalSetup(intent, io)).resolves.toMatchObject({ ok: true });
    expect(server.goals).toMatchObject({
      defaultProfileId: "default",
      weekday: { 1: "training" },
      overrides: { "2026-12-10": "default" },
      profiles: [
        { id: "default", nutrition: defaults },
        {
          id: "training",
          name: "Gym",
          nutrition: { ...nutrition, sodium: 2400 },
          energyMethod: "nasem2023",
          exercisePolicy: "included",
        },
      ],
    });
    expect(server.config.profile).toMatchObject({ timezone: "UTC", pal: "low_active" });
    expect(server.config.profile).not.toHaveProperty("bmr");
    expect(server.config.profile).not.toHaveProperty("tdee");
    expect(server.config.profile).not.toHaveProperty("activityLevel");
  });

  it("checks overlapping profile changes before writing any goals", async () => {
    const server = account();
    const io = actions(server);
    const intent = createGoalSetup(server, "account", "default", profile, nutrition)!;
    server.config.profile = { age: 99 };

    await expect(saveGoalSetup(intent, io)).resolves.toMatchObject({
      ok: false,
      conflict: "profile",
      data: server,
    });
    expect(io.goals).not.toHaveBeenCalled();
    expect(io.profile).not.toHaveBeenCalled();
  });

  it("uses the profile shown when the wizard opened as the submission baseline", async () => {
    const server = account();
    server.config.profile = { name: "Current name" };
    const io = actions(server);
    const intent = createGoalSetup(server, "account", "default", profile, nutrition, {
      name: "Previous name",
    })!;

    await expect(saveGoalSetup(intent, io)).resolves.toMatchObject({
      ok: false,
      conflict: "profile",
    });
    expect(io.goals).not.toHaveBeenCalled();
    expect(server.config.profile).toEqual({ name: "Current name" });
  });

  it("detects a concurrent profile edit after saving the goal", async () => {
    const server = account();
    const io = actions(server);
    const intent = createGoalSetup(server, "account", "default", profile, nutrition)!;
    io.goals.mockImplementationOnce(async (goals) => {
      server.goals = goals;
      server.config.profile = { age: 99 };
    });
    await expect(saveGoalSetup(intent, io)).resolves.toMatchObject({ ok: false });
    expect(io.profile).not.toHaveBeenCalled();
    expect(server.config.profile).toEqual({ age: 99 });
  });

  it("skips a previously committed profile write when its response was lost", async () => {
    const server = account();
    const io = actions(server);
    const intent = createGoalSetup(server, "account", "default", profile, nutrition)!;
    io.profile.mockImplementationOnce(async (value) => {
      server.config.profile = JSON.parse(JSON.stringify(value));
      throw new Error("refresh failed");
    });
    await expect(saveGoalSetup(intent, io)).rejects.toThrow("refresh failed");
    expect(needsGoalSetup(server)).toBe(false);
    await expect(saveGoalSetup(intent, io)).resolves.toMatchObject({ ok: true });
    expect(io.goals).toHaveBeenCalledTimes(1);
    expect(io.profile).toHaveBeenCalledTimes(1);
  });
});
