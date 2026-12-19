"use client";
import { useState } from "react";
import PrivacyStep from "@/app/(member)/onboarding/components/privacy-step";
import WelcomeStep from "@/app/(member)/onboarding/components/welcome-step";
import {
  IntentFields,
  InterestFields,
  RoleField,
} from "@/components/profile/general-fields";
import { StageField, TypeFields } from "@/components/profile/hepatitis-fields";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { roles } from "@/lib/community";
import { usePreferences } from "@/lib/hooks/use-preferences";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function OnboardingPage() {
  const { t } = useTranslation();
  const preferences = usePreferences();
  const { profile, save, isSaving } = preferences;
  const [index, setIndex] = useState(0);
  const steps = [
    "role",
    ...(profile.role === roles[0] ? ["type", "stage", "privacy"] : []),
    "interests",
    "intents",
    "finish",
  ];
  const step = steps[index];
  const position = `${index + 1} / ${steps.length}`;

  async function handleNext() {
    if (step === "intents" && !(await save({ followInterests: true }))) return;
    setIndex(index + 1);
  }
  return (
    <main className="mx-auto my-8 flex w-full max-w-lg flex-col gap-5 sm:my-12">
      <p className="text-sm text-muted-foreground">{position}</p>
      <Progress
        className="rtl:-scale-x-100"
        value={Math.round(((index + 1) * 100) / steps.length)}
        aria-label={position}
      />
      {step === "role" && <RoleField preferences={preferences} />}
      {step === "type" && <TypeFields preferences={preferences} />}
      {step === "stage" && <StageField preferences={preferences} />}
      {step === "privacy" && <PrivacyStep preferences={preferences} />}
      {step === "interests" && <InterestFields preferences={preferences} />}
      {step === "intents" && <IntentFields preferences={preferences} />}
      {step === "finish" ? (
        <WelcomeStep preferences={preferences} />
      ) : (
        <div className="flex justify-between">
          <Button
            type="button"
            variant="ghost"
            disabled={!index}
            onClick={() => setIndex(index - 1)}
          >
            {t("back")}
          </Button>
          <Button type="button" disabled={isSaving} onClick={handleNext}>
            {step === "role" && !profile.role ? t("skip") : t("next")}
          </Button>
        </div>
      )}
    </main>
  );
}
