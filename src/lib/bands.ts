import type { Band } from "@/lib/types";

export const CARE_UNDER = 50;
export const SLIP_UNDER = 80;
export const BEST_MIN = 60;
export const BEST_MAX = 900;
export const VALUE_MIN = 30;
export const VALUE_MAX = 900;

export const BANDS: Array<{ key: Band; label: string; hint: string }> = [
  {
    key: "steady",
    label: "Steady",
    hint: "80 percent or more of the personal best on the profile.",
  },
  {
    key: "slip",
    label: "Slip",
    hint: "From 50 percent through 79 percent of that personal best.",
  },
  {
    key: "care",
    label: "Care",
    hint: "Under 50 percent of that personal best. The page says seek care.",
  },
];

export function isBand(value: string): value is Band {
  return BANDS.some((band) => band.key === value);
}

export function bandLabel(value: string) {
  return BANDS.find((band) => band.key === value)?.label ?? value;
}

export function percentOf(value: number, personalBest: number) {
  if (!Number.isFinite(personalBest) || personalBest <= 0) {
    throw new Error("A personal best is required before a percent can be scored.");
  }
  return Math.round((value / personalBest) * 100);
}

export function classifyBand(percent: number): Band {
  if (percent < CARE_UNDER) return "care";
  if (percent < SLIP_UNDER) return "slip";
  return "steady";
}

export function scoreBlow(value: number, personalBest: number) {
  const percent = percentOf(value, personalBest);
  return { percent, band: classifyBand(percent) };
}

export function seekCare(percent: number) {
  return percent < CARE_UNDER;
}

export const CARE_NOTICE =
  "Seek care. This peak-flow number is under 50 percent of the personal best on the profile. Peak Slip does not recommend an inhaler dose and does not diagnose asthma.";

export function assertBandRules() {
  const cases: Array<[number, Band]> = [
    [0, "care"],
    [49, "care"],
    [50, "slip"],
    [79, "slip"],
    [80, "steady"],
    [100, "steady"],
    [140, "steady"],
  ];
  for (const [percent, expected] of cases) {
    const got = classifyBand(percent);
    if (got !== expected) {
      throw new Error(`Expected ${percent}% to be ${expected}, got ${got}.`);
    }
  }
  if (percentOf(190, 480) !== 40) {
    throw new Error("190 of a 480 best should store as 40 percent.");
  }
  if (!seekCare(percentOf(190, 480))) {
    throw new Error("40 percent must seek care.");
  }
  if (seekCare(50)) {
    throw new Error("50 percent is not under 50.");
  }
}
