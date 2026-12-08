import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Scale,
  Target,
  User,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useBodyScrollLock } from "../hooks/useBodyScrollLock";
import { useDialogFocus } from "../hooks/useDialogFocus";
import { useModalExit } from "../hooks/useModalExit";
import { useModalHistory } from "../hooks/useModalHistory";
import { profileDisplayName } from "../lib/goals";
import type { GoalSetupNutrition, GoalSetupProfileInput } from "../lib/goalSetupTypes";
import { estimateMaintenance, suggestMacros, validateGoalAdjustment } from "../lib/tdee";
import type { GoalProfile } from "../types";

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onManual: () => void;
  onSaveProfileAndGoals: (
    profile: GoalSetupProfileInput,
    nutrition: GoalSetupNutrition,
  ) => Promise<void>;
  initialName?: string;
  initialProfile?: Partial<GoalSetupProfileInput>;
  profileConflict?: Partial<GoalSetupProfileInput>;
  targetProfile?: GoalProfile;
  saveError?: string;
  requiresProfileSelection?: boolean;
}

export interface GoalDraft {
  name: string;
  gender: GoalSetupProfileInput["gender"] | null;
  age: string;
  heightCm: string;
  weightKg: string;
  pal: GoalSetupProfileInput["pal"] | null;
  primaryGoal: GoalSetupProfileInput["primaryGoal"] | null;
  targetWeightKg: string;
  eligible: boolean;
  customKcal: string | null;
}

function inRange(text: string, min: number, max: number) {
  const value = Number(text);
  return Number.isFinite(value) && value >= min && value <= max;
}

export function previewGoal(draft: GoalDraft) {
  const { gender, pal, primaryGoal } = draft;
  if (!draft.eligible) return { ok: false, reason: "ineligible" } as const;
  if (!gender || !pal || !primaryGoal) return { ok: false, reason: "invalidInput" } as const;

  const weightKg = Number(draft.weightKg);
  const heightCm = Number(draft.heightCm);
  const targetWeightKg = primaryGoal === "maintenance" ? undefined : Number(draft.targetWeightKg);
  const profile: GoalSetupProfileInput = {
    name: draft.name.trim(),
    gender,
    age: Number(draft.age),
    heightCm,
    weightKg,
    pal,
    primaryGoal,
    ...(targetWeightKg === undefined ? {} : { targetWeightKg }),
  };
  if (!profile.name) return { ok: false, reason: "invalidInput" } as const;

  const maintenance = estimateMaintenance(profile);
  if (!maintenance.ok) return maintenance;
  const adjustment = validateGoalAdjustment({
    mode: primaryGoal,
    heightCm,
    currentKg: weightKg,
    targetKg: targetWeightKg,
    maintenanceKcal: maintenance.kcal,
    enteredKcal:
      draft.customKcal === null || primaryGoal === "maintenance"
        ? undefined
        : Number(draft.customKcal),
  });
  if (!adjustment.ok) return { ...adjustment, maintenanceKcal: maintenance.kcal };
  const macros = suggestMacros(adjustment.kcal, weightKg);
  return { ...macros, maintenanceKcal: maintenance.kcal, dailyKcal: adjustment.kcal, profile };
}

const totalSteps = 5;
const genders = ["female", "male"] as const;
const activity = ["inactive", "low_active", "active", "very_active"] as const;
const goalModes = ["weight_loss", "maintenance", "weight_gain"] as const;
function draftFromProfile(
  profile: Partial<GoalSetupProfileInput> | undefined,
  initialName: string,
): GoalDraft {
  return {
    name: typeof profile?.name === "string" && profile.name.trim() ? profile.name : initialName,
    gender: profile?.gender && genders.includes(profile.gender) ? profile.gender : null,
    age: profile?.age?.toString() ?? "",
    weightKg: profile?.weightKg?.toString() ?? "",
    heightCm: profile?.heightCm?.toString() ?? "",
    targetWeightKg: profile?.targetWeightKg?.toString() ?? "",
    pal: profile?.pal && activity.includes(profile.pal) ? profile.pal : null,
    primaryGoal:
      profile?.primaryGoal && goalModes.includes(profile.primaryGoal) ? profile.primaryGoal : null,
    eligible: false,
    customKcal: null,
  };
}

const columns = [
  ["kcal", "onboarding.dailyKcal", "kcal"],
  ["protein", "onboarding.protein", "g"],
  ["carbs", "onboarding.carbs", "g"],
  ["fat", "onboarding.fat", "g"],
  ["fiber", "onboarding.dailyFiber", "g"],
] as const;
const fieldClass =
  "w-full min-w-0 rounded-2xl border border-white/10 bg-accent-ink px-4 py-3.5 text-sm font-bold text-white focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

function Option({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`wizard-opt-in w-full rounded-card border p-4 text-left transition active:scale-[0.98] ${
        selected
          ? "border-accent bg-white/[0.06]"
          : "border-white/10 bg-calCard hover:bg-white/[0.06]"
      }`}
    >
      {children}
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "number",
  min,
  max,
  step = "any",
  disabled,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "number" | "text";
  min?: number;
  max?: number;
  step?: "any" | 1;
  disabled?: boolean;
}) {
  return (
    <label className="block space-y-1.5 text-xs font-bold text-ink-secondary">
      <span>{label}</span>
      <input
        type={type}
        inputMode={type === "number" ? (step === 1 ? "numeric" : "decimal") : undefined}
        value={value}
        min={min}
        max={max}
        step={type === "number" ? step : undefined}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className={fieldClass}
      />
    </label>
  );
}

export function OnboardingModal(props: OnboardingModalProps) {
  return props.isOpen ? <GoalWizard {...props} /> : null;
}

function GoalWizard({
  onClose,
  onManual,
  onSaveProfileAndGoals,
  initialName = "",
  initialProfile,
  profileConflict,
  targetProfile,
  saveError,
  requiresProfileSelection,
}: OnboardingModalProps) {
  const { t, i18n } = useTranslation();
  const rootRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const savingRef = useRef(false);
  const exitRef = useRef<"manual" | "close" | null>(null);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<"ileri" | "geri">("ileri");
  const [draft, setDraft] = useState(() => draftFromProfile(initialProfile, initialName));

  useEffect(() => {
    if (!profileConflict) return;
    setDraft(draftFromProfile(profileConflict, initialName));
    setDirection("geri");
    setStep(1);
  }, [profileConflict, initialName]);

  const { requestClose } = useModalHistory({
    active: true,
    canClose: () => !savingRef.current,
    onClose: () => (exitRef.current === "manual" ? onManual() : onClose()),
  });
  const { closing, beginClose } = useModalExit(requestClose);
  useBodyScrollLock(true);
  useDialogFocus({
    containerRef: rootRef,
    active: !closing,
    onEscape: () => leave("close"),
    autoFocus: "container",
  });
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  function leave(action: "manual" | "close") {
    if (savingRef.current || exitRef.current) return;
    exitRef.current = action;
    beginClose();
  }

  useEffect(() => {
    if (requiresProfileSelection && !saving) leave("manual");
  }, [requiresProfileSelection, saving]);

  function change<K extends keyof GoalDraft>(field: K, value: GoalDraft[K]) {
    setFailed(false);
    setDraft((current) => ({ ...current, customKcal: null, [field]: value }));
  }

  const preview = step === totalSteps ? previewGoal(draft) : null;
  const validSteps = [
    Boolean(draft.name.trim()) &&
      Boolean(draft.gender) &&
      Number.isInteger(Number(draft.age)) &&
      inRange(draft.age, 19, 120) &&
      draft.eligible,
    inRange(draft.heightCm, 100, 250) && inRange(draft.weightKg, 25, 400),
    Boolean(draft.pal),
    Boolean(draft.primaryGoal) &&
      (draft.primaryGoal === "maintenance" || inRange(draft.targetWeightKg, 25, 400)),
  ];
  const canContinue = validSteps[step - 1];
  const maintenanceKcal =
    preview && "maintenanceKcal" in preview ? preview.maintenanceKcal : undefined;
  const editableKcal = draft.primaryGoal !== "maintenance" && maintenanceKcal !== undefined;
  const suggestedKcal = preview && "dailyKcal" in preview ? String(preview.dailyKcal) : "";
  const number = new Intl.NumberFormat(i18n.resolvedLanguage, { maximumFractionDigits: 1 });
  const signedNumber = new Intl.NumberFormat(i18n.resolvedLanguage, { signDisplay: "exceptZero" });
  const labels = [
    [User, t("onboarding.step1Title"), t("onboarding.step1Desc")],
    [Scale, t("onboarding.step2Title"), t("onboarding.step2Desc")],
    [Activity, t("onboarding.step3Title"), t("onboarding.step3Desc")],
    [Target, t("onboarding.step4Title"), t("onboarding.step4Desc")],
    [CheckCircle2, t("onboarding.step5Title"), t("onboarding.step5Desc")],
  ] as const;
  const [HeadingIcon, heading, description] = labels[step - 1];

  function move(delta: number) {
    if (savingRef.current || exitRef.current) return;
    if (delta > 0 && !canContinue) return;
    setDirection(delta > 0 ? "ileri" : "geri");
    setStep(step + delta);
  }

  async function handleFinish() {
    if (savingRef.current || exitRef.current || requiresProfileSelection || !preview?.ok) return;
    savingRef.current = true;
    setSaving(true);
    setFailed(false);
    try {
      await onSaveProfileAndGoals(preview.profile, preview.nutrition);
    } catch {
      setFailed(true);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <div
      ref={rootRef}
      data-modal="true"
      role="dialog"
      aria-modal="true"
      aria-busy={saving}
      aria-label={t("onboarding.title")}
      tabIndex={-1}
      className={`glass-screen fixed inset-0 z-[9999] flex h-[100dvh] w-full animate-fadeIn flex-col overflow-hidden bg-app text-white pad-safe ${closing ? "glass-screen-out" : ""}`}
    >
      <div className="pad-safe-t flex flex-none items-center gap-3 px-4 pb-3 sm:px-6">
        <h2 className="min-w-0 flex-1 text-base font-black leading-tight sm:text-lg">
          {t("onboarding.title")}
        </h2>
        <span className="shrink-0 rounded-full border border-accent/20 bg-calCard px-2.5 py-1 font-mono text-[11px] font-bold text-accent">
          {t("onboarding.stepCounter", { step, total: totalSteps })}
        </span>
        <button
          type="button"
          disabled={saving || closing}
          onClick={() => leave("close")}
          aria-label={t("common.close")}
          className="shrink-0 rounded-full p-2 text-ink-secondary transition hover:bg-calCard hover:text-white disabled:opacity-50"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div
        className="flex flex-none gap-1.5 px-4 pb-3 sm:px-6"
        role="progressbar"
        aria-label={t("onboarding.stepStatus", { step, total: totalSteps })}
        aria-valuenow={step}
        aria-valuemin={1}
        aria-valuemax={totalSteps}
      >
        {Array.from({ length: totalSteps }, (_, index) => (
          <span key={index} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <span
              className={`block h-full w-full origin-left rounded-full bg-accent transition-transform duration-500 ${index < step ? "scale-x-100" : "scale-x-0"}`}
            />
          </span>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
        <div
          key={step}
          className={`mx-auto max-w-xl space-y-5 ${direction === "ileri" ? "wizard-step-forward" : "wizard-step-back"}`}
        >
          <div className="space-y-1">
            <h3
              ref={headingRef}
              tabIndex={-1}
              className="flex items-center gap-2 text-xl font-extrabold outline-none"
            >
              <HeadingIcon className="h-5 w-5 shrink-0 text-accent" aria-hidden />
              {heading}
            </h3>
            <p className="text-sm text-ink-secondary">{description}</p>
          </div>

          {saveError && (
            <p role="alert" className="text-sm text-ink-secondary">
              {saveError}
            </p>
          )}

          {step === 1 && (
            <div className="space-y-4 rounded-card border border-white/10 bg-calCard p-4 sm:p-5">
              <Field
                type="text"
                label={t("onboarding.nameLabel")}
                value={draft.name}
                onChange={(value) => change("name", value)}
              />
              <div
                role="group"
                aria-label={t("onboarding.genderLabel")}
                className="grid grid-cols-2 gap-2"
              >
                {genders.map((gender) => (
                  <Option
                    key={gender}
                    selected={draft.gender === gender}
                    onClick={() => change("gender", gender)}
                  >
                    <span className="text-sm font-extrabold">{t(`onboarding.${gender}`)}</span>
                  </Option>
                ))}
              </div>
              <Field
                label={t("onboarding.ageLabel")}
                value={draft.age}
                min={19}
                max={120}
                step={1}
                onChange={(value) => change("age", value)}
              />
              <label className="flex items-start gap-3 text-sm text-ink-secondary">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 shrink-0 accent-accent"
                  checked={draft.eligible}
                  onChange={(event) => change("eligible", event.target.checked)}
                />
                <span>{t("onboarding.eligibility")}</span>
              </label>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 rounded-card border border-white/10 bg-calCard p-4 sm:p-5">
              <Field
                label={t("onboarding.weightLabel")}
                value={draft.weightKg}
                min={25}
                max={400}
                onChange={(value) => change("weightKg", value)}
              />
              <Field
                label={t("onboarding.heightLabel")}
                value={draft.heightCm}
                min={100}
                max={250}
                onChange={(value) => change("heightCm", value)}
              />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              {activity.map((pal) => (
                <Option key={pal} selected={draft.pal === pal} onClick={() => change("pal", pal)}>
                  <span className="block text-sm font-extrabold">
                    {t(`onboarding.activity.${pal}.title`)}
                  </span>
                  <span className="mt-1 block text-xs text-ink-secondary">
                    {t(`onboarding.activity.${pal}.desc`)}
                  </span>
                </Option>
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              {goalModes.map((mode) => (
                <Option
                  key={mode}
                  selected={draft.primaryGoal === mode}
                  onClick={() => change("primaryGoal", mode)}
                >
                  <span className="block text-sm font-extrabold">
                    {t(`onboarding.goal.${mode}.title`)}
                  </span>
                  <span className="mt-1 block text-xs text-ink-secondary">
                    {t(`onboarding.goal.${mode}.desc`)}
                  </span>
                </Option>
              ))}
              {draft.primaryGoal && draft.primaryGoal !== "maintenance" && (
                <Field
                  label={t("onboarding.targetWeightLabel")}
                  value={draft.targetWeightKg}
                  min={25}
                  max={400}
                  onChange={(value) => change("targetWeightKg", value)}
                />
              )}
            </div>
          )}

          {preview && (
            <div className="space-y-4">
              {maintenanceKcal !== undefined && (
                <dl className="flex flex-wrap justify-between gap-2 rounded-card border border-white/10 bg-calCard p-4">
                  <dt className="text-sm font-bold text-ink-secondary">
                    {t("onboarding.maintenanceKcal")}
                  </dt>
                  <dd className="font-mono font-bold">{number.format(maintenanceKcal)} kcal</dd>
                </dl>
              )}
              {editableKcal && (
                <div className="space-y-2 rounded-card border border-white/10 bg-calCard p-4">
                  <Field
                    label={t("onboarding.dailyKcal")}
                    value={draft.customKcal ?? suggestedKcal}
                    min={1201}
                    step={1}
                    disabled={saving || closing}
                    onChange={(value) => change("customKcal", value)}
                  />
                  <p className="text-xs text-ink-secondary">{t("onboarding.adjustmentHint")}</p>
                  {preview.ok && (
                    <p className="text-sm text-ink-secondary">
                      {t("onboarding.difference", {
                        kcal: signedNumber.format(preview.nutrition.kcal - preview.maintenanceKcal),
                      })}
                    </p>
                  )}
                </div>
              )}
              {targetProfile && (
                <h4 className="break-words text-sm font-extrabold">
                  {t("onboarding.compareProfile", { name: profileDisplayName(targetProfile, t) })}
                </h4>
              )}
              {(targetProfile || preview.ok) && (
                <table className="w-full border-separate border-spacing-y-1.5 text-sm">
                  <thead>
                    <tr className="text-xs text-ink-secondary">
                      <td />
                      {targetProfile && (
                        <th scope="col" className="px-2 text-right">
                          {t("onboarding.currentValue")}
                        </th>
                      )}
                      <th scope="col" className="px-2 text-right">
                        {t("onboarding.proposedValue")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {columns.map(([key, label, unit]) => (
                      <tr key={key} className="bg-calCard">
                        <th scope="row" className="rounded-l-xl px-2 py-2 text-left font-semibold">
                          {t(label)}
                        </th>
                        {targetProfile && (
                          <td className="px-2 text-right font-mono">
                            {number.format(targetProfile.nutrition[key])} {unit}
                          </td>
                        )}
                        <td className="rounded-r-xl px-2 text-right font-mono">
                          {preview.ok ? `${number.format(preview.nutrition[key])} ${unit}` : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {!preview.ok && (
                <p role="alert" className="text-sm text-ink-secondary">
                  {t(`onboarding.adjustment.${preview.reason}`)}
                </p>
              )}
              {failed && !saveError && (
                <p role="alert" className="text-sm text-ink-secondary">
                  {t("onboarding.saveFailed")}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex-none border-t border-white/10 bg-app p-4 sm:p-5">
        <div className="mx-auto max-w-xl space-y-2">
          <div className="flex items-center gap-3">
            {step > 1 && (
              <button
                type="button"
                disabled={saving || closing}
                onClick={() => move(-1)}
                aria-label={t("common.back")}
                className="rounded-full bg-calCard p-3.5 text-ink-secondary transition hover:text-white disabled:opacity-50"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden />
              </button>
            )}
            <button
              type="button"
              disabled={
                saving ||
                closing ||
                requiresProfileSelection ||
                (step === totalSteps ? !preview?.ok : !canContinue)
              }
              onClick={step === totalSteps ? handleFinish : () => move(1)}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-accent px-4 py-3.5 text-sm font-extrabold text-accent-ink transition active:scale-[0.98] disabled:opacity-50"
            >
              {step === totalSteps
                ? saving
                  ? t("common.loading")
                  : t("onboarding.saveGoals")
                : t("common.continue")}
              {step < totalSteps && <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />}
            </button>
          </div>
          <button
            type="button"
            disabled={saving || closing}
            onClick={() => leave("manual")}
            className="w-full rounded-xl px-3 py-2 text-sm font-semibold text-ink-secondary transition hover:bg-calCard hover:text-white disabled:opacity-50"
          >
            {t("onboarding.manualGoals")}
          </button>
        </div>
      </div>
    </div>
  );
}
