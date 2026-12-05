import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function bandEnabled() {
  return (await getSetting("bandEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, slipName] = await Promise.all([
    getSetting("companyName", "Peak Slip"),
    getSetting("supportEmail", "hello@peakslip.test"),
    getSetting("slipName", "North window"),
  ]);
  return { companyName, supportEmail, slipName };
}
