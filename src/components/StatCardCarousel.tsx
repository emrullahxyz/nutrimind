import { useRef, useState, type UIEvent } from "react";
import { useTranslation } from "react-i18next";
import type { Nutrition } from "../types";
import { HeroCalorieCard } from "./HeroCalorieCard";
import { HealthScoreCard } from "./HealthScoreCard";
import { MacroCardGrid } from "./MacroCardGrid";
import { MicroCardGrid } from "./MicroCardGrid";

interface StatCardCarouselProps {
  total: Nutrition;
  goal: Nutrition;
  burnedKcal?: number;
  addExerciseToTarget?: boolean;
  showRatio: boolean;
  onToggleRatio: () => void;
  onOpenExercise?: () => void;
}

export function StatCardCarousel({
  total,
  goal,
  burnedKcal = 0,
  addExerciseToTarget,
  showRatio,
  onToggleRatio,
  onOpenExercise,
}: StatCardCarouselProps) {
  const { t } = useTranslation();
  const [activePage, setActivePage] = useState<0 | 1>(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  function handleScroll(e: UIEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    if (el.clientWidth > 0) {
      const page = Math.round(el.scrollLeft / el.clientWidth);
      setActivePage(page === 1 ? 1 : 0);
    }
  }

  function scrollToPage(page: 0 | 1) {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        left: page * scrollRef.current.clientWidth,
        behavior: "smooth",
      });
      setActivePage(page);
    }
  }

  return (
    /* `data-guide-target`: ilk kullanım rehberinin 1. adımı bu bloğu vurgular
       (bkz. src/lib/guide.ts). Sınıf/DOM sırası yerine kararlı bir işaret. */
    <div data-guide-target="day-summary" className="flex flex-col gap-3">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        style={{ scrollbarWidth: "none" }}
      >
        {/* Sayfa 1: Kalori Kartı + Makro Kartları */}
        <div className="w-full flex-none snap-center flex flex-col gap-4">
          <HeroCalorieCard
            consumed={total.kcal}
            target={goal.kcal}
            burnedKcal={burnedKcal}
            addExerciseToTarget={addExerciseToTarget}
            showRatio={showRatio}
            onToggleRatio={onToggleRatio}
            onOpenExercise={onOpenExercise}
          />
          <MacroCardGrid total={total} goal={goal} showRatio={showRatio} onToggleRatio={onToggleRatio} />
        </div>

        {/* Sayfa 2: Sağlık Skoru Kartı + Mikro Kartları */}
        <div className="w-full flex-none snap-center flex flex-col gap-4">
          <HealthScoreCard total={total} goal={goal} />
          <MicroCardGrid total={total} goal={goal} showRatio={showRatio} onToggleRatio={onToggleRatio} />
        </div>
      </div>

      <div className="flex items-center justify-center gap-1.5 py-1">
        <button
          type="button"
          onClick={() => scrollToPage(0)}
          aria-label={t("common.page", { n: 1 })}
          className={`h-1.5 rounded-full transition-all duration-300 ${
            activePage === 0 ? "w-6 bg-accent" : "w-1.5 bg-white/20 hover:bg-white/40"
          }`}
        />
        <button
          type="button"
          onClick={() => scrollToPage(1)}
          aria-label={t("common.page", { n: 2 })}
          className={`h-1.5 rounded-full transition-all duration-300 ${
            activePage === 1 ? "w-6 bg-accent" : "w-1.5 bg-white/20 hover:bg-white/40"
          }`}
        />
      </div>
    </div>
  );
}
