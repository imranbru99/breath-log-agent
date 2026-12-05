"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canEditReading, canWriteAll, canWriteReadings, ownerBest, resolveOwnerId } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { BEST_MIN, scoreBlow } from "@/lib/bands";
import { prisma } from "@/lib/db";
import { enqueuePeakBand } from "@/lib/jobs";
import type { FormState } from "@/lib/types";
import { parseReading } from "@/lib/validators";
import { requireUser } from "@/server/session";

function refresh() {
  revalidatePath("/dashboard");
  revalidatePath("/readings");
  revalidatePath("/timeline");
  revalidatePath("/care");
  revalidatePath("/efforts");
  revalidatePath("/bands");
  revalidatePath("/today");
  revalidatePath("/compare");
  revalidatePath("/admin");
  revalidatePath("/admin/readings");
}

export async function saveReading(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteReadings(actor)) return { error: "Your role cannot add peak-flow numbers." };

  const parsed = parseReading(formData);
  if (!parsed.ok) return { error: parsed.error };

  const id = String(formData.get("id") || "");
  const ownerId = await resolveOwnerId(actor, String(formData.get("ownerId") || ""));
  if (!ownerId) return { error: "Choose a person who has an active account." };

  const best = await ownerBest(ownerId);
  if (best < BEST_MIN) {
    return { error: "Set a personal best on that account before logging a number." };
  }
  const scored = scoreBlow(parsed.data.value, best);
  const data = { ...parsed.data, percent: scored.percent, band: scored.band };

  if (id) {
    const existing = await prisma.reading.findUnique({ where: { id } });
    if (!existing) return { error: "That number is no longer on the slip." };
    if (!canEditReading(actor, existing.userId)) return { error: "You can edit only your own numbers." };
    const userId = canWriteAll(actor) ? ownerId : existing.userId;
    const ownerBestNow = userId === ownerId ? best : await ownerBest(userId);
    if (ownerBestNow < BEST_MIN) return { error: "Set a personal best on that account before logging a number." };
    const rescored = userId === ownerId ? scored : scoreBlow(parsed.data.value, ownerBestNow);
    await prisma.reading.update({
      where: { id },
      data: { ...parsed.data, percent: rescored.percent, band: rescored.band, userId },
    });
    await writeAudit(
      actor.id,
      "reading.update",
      "Reading",
      id,
      `${parsed.data.value} is ${rescored.percent}% and marked ${rescored.band}.`,
    );
    await enqueuePeakBand(actor.id, { readingId: id });
    refresh();
    redirect(`/readings/${id}?saved=1`);
  }

  const created = await prisma.reading.create({
    data: { ...data, userId: ownerId },
  });
  await writeAudit(
    actor.id,
    "reading.create",
    "Reading",
    created.id,
    `${data.value} is ${data.percent}% and marked ${data.band}.`,
  );
  await enqueuePeakBand(actor.id, { readingId: created.id });
  refresh();
  redirect(`/readings/${created.id}?saved=1`);
}

export async function deleteReading(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const returnTo = String(formData.get("returnTo") || "") === "/admin/readings" ? "/admin/readings" : "/readings";
  if (formData.get("confirm") !== "on") redirect(`${returnTo}/${id}?error=confirm`);
  const existing = await prisma.reading.findUnique({ where: { id } });
  if (!existing) redirect(returnTo);
  if (!canEditReading(actor, existing.userId)) redirect("/forbidden");
  await prisma.reading.delete({ where: { id } });
  await writeAudit(actor.id, "reading.delete", "Reading", id, `Removed ${existing.value}.`);
  refresh();
  redirect(`${returnTo}?saved=1`);
}
