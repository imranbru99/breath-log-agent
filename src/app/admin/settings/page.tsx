import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function SettingsAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const rows = await prisma.setting.findMany();
  const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  return (
    <>
      <PageIntro
        kicker="Settings"
        title="Install"
        lede="The care cut stays at 50 percent. bandEnabled decides whether PEAK_BAND rewrites stored bands."
      />
      <Flash saved={query.saved} error={query.error} />
      <form className="fields" action={saveSettings}>
        <label>
          Company name
          <input name="companyName" defaultValue={map.companyName || "Peak Slip"} required />
        </label>
        <label>
          Support email
          <input name="supportEmail" type="email" defaultValue={map.supportEmail || "hello@peakslip.test"} required />
        </label>
        <label>
          Slip name
          <input name="slipName" defaultValue={map.slipName || "North window"} required />
        </label>
        <label className="check">
          <input type="checkbox" name="bandEnabled" defaultChecked={(map.bandEnabled || "true") === "true"} />
          <span>bandEnabled</span>
        </label>
        <button className="btn" type="submit">
          Save settings
        </button>
      </form>
    </>
  );
}
