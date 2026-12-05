import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";
import type { Prisma } from "@prisma/client";

export function seesAllReadings(user: SessionUser) {
  return can(user, "readings.read.all");
}

export function canWriteAll(user: SessionUser) {
  return can(user, "readings.write.all");
}

export function canWriteReadings(user: SessionUser) {
  return can(user, "readings.write.own") || can(user, "readings.write.all");
}

export function canReadReadings(user: SessionUser) {
  return can(user, "readings.read.own") || can(user, "readings.read.all");
}

export function readingWhere(user: SessionUser): Prisma.ReadingWhereInput {
  return seesAllReadings(user) ? {} : { userId: user.id };
}

export function canEditReading(user: SessionUser, ownerId: string) {
  if (canWriteAll(user)) return true;
  return can(user, "readings.write.own") && user.id === ownerId;
}

export function canViewReading(user: SessionUser, ownerId: string) {
  if (seesAllReadings(user)) return true;
  return can(user, "readings.read.own") && user.id === ownerId;
}

export async function resolveOwnerId(actor: SessionUser, requested: string) {
  if (!canWriteAll(actor)) return actor.id;
  const id = requested || actor.id;
  const owner = await prisma.user.findFirst({ where: { id, active: true } });
  return owner?.id ?? null;
}

export async function activePeople() {
  return prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
}

export async function ownerBest(userId: string) {
  const profile = await prisma.profile.findUnique({ where: { userId } });
  return profile?.personalBest ?? 0;
}
