import { BEST_MAX, BEST_MIN, VALUE_MAX, VALUE_MIN } from "@/lib/bands";
import { isEffort } from "@/lib/efforts";
import { parseWhen } from "@/lib/format";

export type ReadingInput = {
  value: number;
  effort: string;
  recordedAt: Date;
  note: string;
};

export function parseReading(formData: FormData): { ok: true; data: ReadingInput } | { ok: false; error: string } {
  const raw = String(formData.get("value") || "").trim();
  const effort = String(formData.get("effort") || "");
  const recordedAt = parseWhen(String(formData.get("recordedAt") || ""));
  const note = cleanText(formData.get("note"), 500);

  if (!/^\d+$/.test(raw)) return { ok: false, error: "Enter the peak-flow number as a whole number." };
  const value = Number(raw);
  if (value < VALUE_MIN || value > VALUE_MAX) {
    return { ok: false, error: `Peak Slip stores meter numbers from ${VALUE_MIN} to ${VALUE_MAX}.` };
  }
  if (!isEffort(effort)) return { ok: false, error: "Choose a session: dawn, day, dusk, or extra." };
  if (!recordedAt) return { ok: false, error: "Enter the date and time of the blow." };
  if (recordedAt.getTime() > Date.now() + 2 * 60 * 1000) {
    return { ok: false, error: "The time cannot be in the future." };
  }
  return { ok: true, data: { value, effort, recordedAt, note } };
}

export function parseBest(value: FormDataEntryValue | null) {
  const text = String(value || "").trim();
  if (!/^\d+$/.test(text)) return null;
  const number = Number(text);
  if (number < BEST_MIN || number > BEST_MAX) return null;
  return number;
}

export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "").trim().toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "").trim().slice(0, max);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "note";
}

export function safeNext(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/dashboard";
  return value;
}
