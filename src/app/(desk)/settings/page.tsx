import { Flash, PageIntro } from "@/components/bits";
import { PasswordForm } from "@/components/forms";
import { bandEnabled } from "@/lib/settings";

export const metadata = { title: "Preferences" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const query = await searchParams;
  const enabled = await bandEnabled();
  return (
    <>
      <PageIntro
        kicker="Preferences"
        title="Password"
        lede={`bandEnabled is ${enabled ? "on" : "off"} for this install. Only the office can change that flag.`}
      />
      <Flash saved={query.saved} />
      <PasswordForm />
    </>
  );
}
