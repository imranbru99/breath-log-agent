export const EFFORTS = [
  {
    key: "dawn",
    label: "Dawn",
    hint: "The first number of the morning. Peak Slip does not tell you when to blow.",
  },
  {
    key: "day",
    label: "Day",
    hint: "A number taken in the middle of the day.",
  },
  {
    key: "dusk",
    label: "Dusk",
    hint: "A number taken in the evening.",
  },
  {
    key: "extra",
    label: "Extra",
    hint: "Another blow the same day. Add a note if you want to remember why.",
  },
] as const;

export type Effort = (typeof EFFORTS)[number]["key"];

export function isEffort(value: string): value is Effort {
  return EFFORTS.some((item) => item.key === value);
}

export function effortLabel(value: string) {
  return EFFORTS.find((item) => item.key === value)?.label ?? value;
}
