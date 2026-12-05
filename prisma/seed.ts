import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/db";
import { assertBandRules, percentOf, seekCare } from "../src/lib/bands";
import { enqueuePeakBand, processDueJobs } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

async function main() {
  assertBandRules();

  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.reading.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Peak Slip install, including role permissions, account deletion, the bandEnabled flag, and every slip.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Office desk. Edit numbers, run PEAK_BAND, and manage the journal. Cannot edit roles or delete accounts.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Personal slip. Set your own best and log your own peak-flow numbers.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@peakslip.test",
      passwordHash: adminHash,
      name: "Mara Ellison",
      phone: "503-555-0160",
      address: "18 Air Street, Portland",
      roleId: adminRole.id,
      profile: { create: { personalBest: 0, meterLabel: "" } },
    },
  });
  await prisma.user.create({
    data: {
      email: "staff@peakslip.test",
      passwordHash: staffHash,
      name: "Jonah Pike",
      phone: "503-555-0164",
      address: "18 Air Street, Portland",
      roleId: staffRole.id,
      profile: { create: { personalBest: 0, meterLabel: "" } },
    },
  });
  const member = await prisma.user.create({
    data: {
      email: "user@peakslip.test",
      passwordHash: userHash,
      name: "Lina Ortiz",
      phone: "503-555-0171",
      address: "4 North Window, Portland",
      roleId: userRole.id,
      profile: { create: { personalBest: 480, meterLabel: "Pocket meter, north window" } },
    },
  });

  const personalBest = 480;
  const value = 190;
  await prisma.reading.create({
    data: {
      userId: member.id,
      value,
      percent: 0,
      band: "steady",
      effort: "dawn",
      note: "Morning blow. The meter showed 190.",
      recordedAt: new Date(),
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Peak Slip" },
      { key: "supportEmail", value: "hello@peakslip.test" },
      { key: "slipName", value: "North window" },
      { key: "bandEnabled", value: "true" },
    ],
  });

  await enqueuePeakBand(admin.id, { userId: member.id });
  const summary = await processDueJobs();
  if (summary.failed) throw new Error("Seeded PEAK_BAND jobs failed.");

  const stored = await prisma.reading.findMany();
  if (stored.length !== 1) throw new Error("Seed should keep one low reading.");
  const row = stored[0];
  const expected = percentOf(value, personalBest);
  if (row.percent !== expected) throw new Error(`Stored percent ${row.percent}, expected ${expected}.`);
  if (row.band !== "care") throw new Error(`Low reading stored as ${row.band}, expected care.`);
  if (!seekCare(row.percent)) throw new Error("The seeded reading must be under 50 percent.");

  const notices = await prisma.notification.count({ where: { userId: member.id, title: "Seek care" } });
  if (notices < 1) throw new Error("PEAK_BAND should leave a seek-care notice for the low reading.");

  const later = new Date();
  later.setDate(later.getDate() + 2);
  await enqueuePeakBand(admin.id, { userId: member.id }, later);

  const staffLinks = await prisma.rolePermission.findMany({
    where: { roleId: staffRole.id },
    include: { permission: true },
  });
  if (staffLinks.some((link) => link.permission.key === "users.delete" || link.permission.key === "roles.write")) {
    throw new Error("Staff must not hold delete-user or edit-role.");
  }

  await prisma.contactMessage.create({
    data: {
      name: "Helena Voss",
      email: "helena@example.com",
      subject: "Where does seek care appear?",
      message:
        "I want to confirm today's page says seek care when the number is under 50 percent of my best, and that it does not suggest an inhaler dose. Please point me at that screen.",
      userId: member.id,
    },
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "under-fifty",
        title: "What under 50 percent means",
        excerpt: "A stored percent under 50 is marked care. The page says seek care. That sentence is the whole instruction.",
        authorName: "Mara Ellison",
        published: true,
        publishedAt: new Date("2026-11-12T09:00:00"),
        content: article([
          "Peak Slip divides the number you type by the personal best you set, then rounds to a whole percent. Under 50 is care. Fifty through 79 is slip. Eighty and above is steady.",
          "The today page uses the latest number dated today. If that percent is under 50, the page says seek care. The number page says the same thing for that row.",
          "The sentence does not name a medicine, a dose, or a diagnosis. If the number worries you, use a clinician or urgent service you already have. Peak Slip does not call anyone.",
        ]),
      },
      {
        slug: "the-best-you-set",
        title: "The best is yours to set",
        excerpt: "Peak Slip will not invent a personal best and will not raise it when a later blow is higher.",
        authorName: "Mara Ellison",
        published: true,
        publishedAt: new Date("2026-11-20T09:00:00"),
        content: article([
          "The personal best is a whole number from 60 to 900. You type it. A new account starts at zero, and a number cannot be saved until a best is on the profile.",
          "If a blow lands above that best, the percent can pass 100 and the band stays steady. The slip leaves the best where you put it.",
          "Saving a new best queues PEAK_BAND. While bandEnabled is on, the job rewrites older percents. While it is off, the job records a skip and leaves stored bands alone.",
        ]),
      },
      {
        slug: "what-the-slip-will-not-say",
        title: "What the slip will not say",
        excerpt: "No inhaler dose. No asthma diagnosis. The desk stores a number and a percent.",
        authorName: "Jonah Pike",
        published: true,
        publishedAt: new Date("2026-11-28T09:00:00"),
        content: article([
          "People ask whether a care band means a condition. It does not. Peak Slip does not diagnose asthma. The band is a label on arithmetic.",
          "People also ask for a dose. The pages, notices, and job results do not recommend an inhaler dose. They do not name a device setting.",
          "Export the CSV if you want the numbers in a conversation you already have. The file is a table, not a letter to a clinic.",
        ]),
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Adele Cho",
        role: "Keeps a dawn number",
        quote: "I type the number off the meter after the morning blow. Peak Slip shows the percent of the best I set.",
        sortOrder: 1,
      },
      {
        name: "Samir Haddad",
        role: "Exports a CSV",
        quote: "The care line is a sentence, not a prescription. I can hand the CSV to a conversation I already have.",
        sortOrder: 2,
      },
      {
        name: "Ruth Keller",
        role: "Set her own best",
        quote: "I chose the personal best. The slip did not replace it when a later number came in higher.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Window",
        price: "$0",
        period: "for one person",
        description: "A personal slip: best, numbers, today, and your own CSV.",
        features: "Personal best you set|Today page with seek care under 50 percent|Your own CSV",
        sortOrder: 1,
      },
      {
        name: "Desk",
        price: "$12",
        period: "per month",
        description: "A staff desk for a household that shares one install.",
        features: "See every slip|Queue PEAK_BAND|Journal and messages",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Office",
        price: "$48",
        period: "per month",
        description: "Admin control of roles, deletion, and the bandEnabled flag.",
        features: "Edit roles|Delete accounts|Install settings",
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.create({
    data: {
      name: "Air mark",
      path: "/mark.svg",
      mime: "image/svg+xml",
      note: "White disc with an air-blue center, used as the slip mark.",
    },
  });
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
