import { NextResponse } from "next/server";
import { canViewReading } from "@/lib/access";
import { bandLabel, isBand } from "@/lib/bands";
import { effortLabel, isEffort } from "@/lib/efforts";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required", { status: 401 });
  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") || "own";
  const band = url.searchParams.get("band") || "";
  const effort = url.searchParams.get("effort") || "";
  const where: Prisma.ReadingWhereInput = {};
  if (scope === "all") {
    if (!can(user, "export.readings") && !can(user, "readings.read.all")) {
      return new NextResponse("Not allowed", { status: 403 });
    }
  } else if (!canViewReading(user, user.id) && !can(user, "readings.read.own")) {
    return new NextResponse("Not allowed", { status: 403 });
  } else {
    where.userId = user.id;
  }
  if (band) {
    if (!isBand(band)) return new NextResponse("Unknown band", { status: 400 });
    where.band = band;
  }
  if (effort) {
    if (!isEffort(effort)) return new NextResponse("Unknown session", { status: 400 });
    where.effort = effort;
  }
  const rows = await prisma.reading.findMany({
    where,
    include: { user: { select: { name: true, email: true, profile: true } } },
    orderBy: [{ recordedAt: "desc" }, { createdAt: "desc" }],
  });
  const csv = toCsv([
    ["recordedAt", "value", "personalBest", "percent", "effort", "band", "note", "person", "email"],
    ...rows.map((row) => [
      formatWhen(row.recordedAt),
      row.value,
      row.user.profile?.personalBest ?? "",
      row.percent,
      effortLabel(row.effort),
      bandLabel(row.band),
      row.note,
      row.user.name,
      row.user.email,
    ]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="peak-slip-numbers.csv"',
    },
  });
}
