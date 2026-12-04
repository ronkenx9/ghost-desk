// Hook that tracks boot / onboarding state.
// Reads/writes two localStorage keys:
//   ghost-desk-onboarding  → { onboardingDone: boolean }
//   ghost-desk-prefs       → { practiceName: string }

import { useState, useCallback } from "react";
import { useJobStore } from "@/jobs/jobStore";
import { SEED_JOB } from "@/jobs/seedJob";

const ONBOARDING_KEY = "ghost-desk-onboarding";
const PREFS_KEY = "ghost-desk-prefs";

function readOnboardingDone(): boolean {
  try {
    const raw = localStorage.getItem(ONBOARDING_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { onboardingDone?: boolean };
    return parsed.onboardingDone === true;
  } catch {
    return false;
  }
}

function readPracticeName(): string {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return "";
    const parsed = JSON.parse(raw) as { practiceName?: string };
    return typeof parsed.practiceName === "string" ? parsed.practiceName : "";
  } catch {
    return "";
  }
}

export function useOnboarding(): {
  showBoot: boolean;
  showOnboarding: boolean;
  practiceName: string;
  skipBoot: () => void;
  completeOnboarding: (practiceName: string, loadDemo: boolean) => void;
} {
  const done = readOnboardingDone();

  const [showBoot, setShowBoot] = useState<boolean>(!done);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(!done);
  const [practiceName, setPracticeName] = useState<string>(() => readPracticeName());

  const loadSeedJob = useJobStore((s) => s.loadSeedJob);

  const skipBoot = useCallback(() => {
    setShowBoot(false);
  }, []);

  const completeOnboarding = useCallback(
    (name: string, loadDemo: boolean) => {
      const trimmed = name.trim() || "the studio";

      // Persist
      try {
        localStorage.setItem(ONBOARDING_KEY, JSON.stringify({ onboardingDone: true }));
        localStorage.setItem(PREFS_KEY, JSON.stringify({ practiceName: trimmed }));
      } catch {
        // localStorage unavailable — continue anyway
      }

      if (loadDemo) {
        loadSeedJob(SEED_JOB);
      }

      setPracticeName(trimmed);
      setShowOnboarding(false);
      setShowBoot(false);
    },
    [loadSeedJob]
  );

  return { showBoot, showOnboarding, practiceName, skipBoot, completeOnboarding };
}
