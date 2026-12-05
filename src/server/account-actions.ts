"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { BEST_MAX, BEST_MIN } from "@/lib/bands";
import { prisma } from "@/lib/db";
import { enqueuePeakBand } from "@/lib/jobs";
import type { FormState } from "@/lib/types";
import { cleanText, parseBest } from "@/lib/validators";
import { requireUser } from "@/server/session";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const name = cleanText(formData.get("name"), 80);
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 180);
  const notifyOnCare = formData.get("notifyOnCare") === "on";
  if (name.length < 2) return { error: "Enter the name you want on the slip." };

  await prisma.user.update({
    where: { id: actor.id },
    data: { name, phone, address, notifyOnCare },
  });
  await writeAudit(actor.id, "profile.update", "User", actor.id, "Updated profile details.");
  revalidatePath("/profile");
  revalidatePath("/dashboard");
  redirect("/profile?saved=1");
}

export async function saveBest(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const personalBest = parseBest(formData.get("personalBest"));
  const meterLabel = cleanText(formData.get("meterLabel"), 80);
  if (personalBest == null) {
    return { error: `Personal best is a whole number from ${BEST_MIN} to ${BEST_MAX}. You set it. Peak Slip will not invent one.` };
  }

  await prisma.profile.upsert({
    where: { userId: actor.id },
    update: { personalBest, meterLabel },
    create: { userId: actor.id, personalBest, meterLabel },
  });
  await enqueuePeakBand(actor.id, { userId: actor.id });
  await writeAudit(actor.id, "profile.best", "Profile", actor.id, `Personal best set to ${personalBest}.`);
  revalidatePath("/best");
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/compare");
  redirect("/best?saved=1");
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const current = String(formData.get("current") || "");
  const next = String(formData.get("next") || "");
  if (next.length < 8 || next.length > 72) return { error: "Use a new password of 8 to 72 characters." };
  const user = await prisma.user.findUnique({ where: { id: actor.id } });
  if (!user) return { error: "Account not found." };
  const match = await bcrypt.compare(current, user.passwordHash);
  if (!match) return { error: "The current password does not match." };
  await prisma.user.update({
    where: { id: actor.id },
    data: { passwordHash: await bcrypt.hash(next, 10) },
  });
  await writeAudit(actor.id, "profile.password", "User", actor.id, "Changed password.");
  redirect("/settings?saved=1");
}

export async function markNotification(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const notice = await prisma.notification.findUnique({ where: { id } });
  if (!notice || notice.userId !== actor.id) redirect("/notifications");
  await prisma.notification.update({ where: { id }, data: { read: true } });
  revalidatePath("/notifications");
  redirect("/notifications");
}

export async function markAllNotifications() {
  const actor = await requireUser();
  await prisma.notification.updateMany({ where: { userId: actor.id, read: false }, data: { read: true } });
  revalidatePath("/notifications");
  redirect("/notifications");
}
