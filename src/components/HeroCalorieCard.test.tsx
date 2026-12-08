import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { formatNumber } from "../lib/format";
import { HeroCalorieCard } from "./HeroCalorieCard";

describe("HeroCalorieCard exercise policy", () => {
  it.each([
    { addExerciseToTarget: false, target: 2200, remaining: 1100, percent: 50, burned: "🔥 300" },
    { addExerciseToTarget: undefined, target: 2500, remaining: 1400, percent: 44, burned: "🔥 +300" },
  ])("uses the same adjusted target for every display (%j)", (testCase) => {
    const html = renderToStaticMarkup(
      <HeroCalorieCard
        consumed={1100}
        target={2200}
        burnedKcal={300}
        addExerciseToTarget={testCase.addExerciseToTarget}
        showRatio={false}
        onToggleRatio={() => {}}
      />,
    );
    expect(html).toContain(formatNumber(testCase.target) + " kcal");
    expect(html).toContain(">" + formatNumber(testCase.remaining) + "</span>");
    expect(html).toContain(testCase.burned);
    expect(html).toContain(`var(--ring-bright) ${testCase.percent}%`);
  });
});
