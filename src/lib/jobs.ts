import { writeAudit } from "@/lib/audit";
import { CARE_NOTICE, scoreBlow } from "@/lib/bands";
import { prisma } from "@/lib/db";
import { bandEnabled } from "@/lib/settings";

export const PEAK_BAND = "PEAK_BAND";

type BandPayload = { readingId?: string; userId?: string };

function parsePayload(payload: string): BandPayload {
  try {
    const parsed = JSON.parse(payload) as BandPayload;
    return {
      readingId: typeof parsed.readingId === "string" ? parsed.readingId : undefined,
      userId: typeof parsed.userId === "string" ? parsed.userId : undefined,
    };
  } catch {
    return {};
  }
}

async function rewriteReading(
  reading: {
    id: string;
    value: number;
    percent: number;
    band: string;
    userId: string;
    user: { notifyOnCare: boolean };
  },
  personalBest: number,
  actorId: string | null,
) {
  const next = scoreBlow(reading.value, personalBest);
  const changed = next.percent !== reading.percent || next.band !== reading.band;
  if (changed) {
    await prisma.reading.update({
      where: { id: reading.id },
      data: { percent: next.percent, band: next.band },
    });
    if (next.band === "care" && reading.user.notifyOnCare) {
      await prisma.notification.create({
        data: {
          userId: reading.userId,
          title: "Seek care",
          body: CARE_NOTICE,
        },
      });
    }
  }
  await writeAudit(
    actorId,
    "reading.band",
    "Reading",
    reading.id,
    `${reading.value} is ${next.percent}% of ${personalBest} and marked ${next.band}.`,
  );
  return next;
}

export async function applyPeakBand(payload: string, actorId: string | null) {
  const parsed = parsePayload(payload);
  const enabled = await bandEnabled();

  if (parsed.readingId) {
    const reading = await prisma.reading.findUnique({
      where: { id: parsed.readingId },
      include: { user: { select: { notifyOnCare: true, email: true, profile: true } } },
    });
    if (!reading) throw new Error("That peak-flow number is no longer on the slip.");
    if (!enabled) {
      return `Skipped ${reading.id} because bandEnabled is off. The stored percent and band were left unchanged.`;
    }
    const best = reading.user.profile?.personalBest ?? 0;
    if (best < 1) throw new Error("That profile has no personal best, so PEAK_BAND cannot score the blow.");
    const next = await rewriteReading(reading, best, actorId);
    return `Reading ${reading.id}: ${reading.value} is ${next.percent}% of personal best ${best}, marked ${next.band}. Seek care applies under 50 percent. No inhaler dose. No asthma diagnosis.`;
  }

  if (parsed.userId) {
    const person = await prisma.user.findUnique({
      where: { id: parsed.userId },
      include: { profile: true },
    });
    if (!person) throw new Error("That person is no longer on this install.");
    const readings = await prisma.reading.findMany({
      where: { userId: parsed.userId },
      include: { user: { select: { notifyOnCare: true } } },
    });
    if (!enabled) {
      return `Skipped ${readings.length} numbers for ${person.email} because bandEnabled is off. Stored percents and bands were left unchanged.`;
    }
    const best = person.profile?.personalBest ?? 0;
    if (best < 1) throw new Error(`${person.email} has no personal best, so PEAK_BAND cannot score the slip.`);
    let care = 0;
    for (const reading of readings) {
      const next = await rewriteReading(reading, best, actorId);
      if (next.band === "care") care += 1;
    }
    return `Rescored ${readings.length} numbers for ${person.email} against personal best ${best}. Care count ${care}. Seek care applies under 50 percent.`;
  }

  throw new Error("PEAK_BAND needs a readingId or a userId.");
}

async function samePending(payload: BandPayload) {
  const pending = await prisma.job.findMany({
    where: { type: PEAK_BAND, status: "pending" },
    select: { payload: true },
  });
  return pending.some((job) => {
    const parsed = parsePayload(job.payload);
    if (payload.readingId) return parsed.readingId === payload.readingId && !parsed.userId;
    if (payload.userId) return parsed.userId === payload.userId && !parsed.readingId;
    return false;
  });
}

export async function enqueuePeakBand(createdById: string, payload: BandPayload, runAt = new Date()) {
  if (!payload.readingId && !payload.userId) return null;
  if (await samePending(payload)) return null;
  return prisma.job.create({
    data: {
      type: PEAK_BAND,
      payload: JSON.stringify(payload),
      status: "pending",
      runAt,
      createdById,
    },
  });
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      if (job.type !== PEAK_BAND) {
        throw new Error(`No handler is registered for job type ${job.type}.`);
      }
      const result = await applyPeakBand(job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
