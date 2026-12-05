import { PageIntro } from "@/components/bits";
import { LoginForm } from "@/components/forms";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const query = await searchParams;
  const next = query.next && query.next.startsWith("/") && !query.next.startsWith("//") ? query.next : "/dashboard";
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro kicker="Sign in" title="Open your slip" lede="Use the email on the account. Seeded desks are listed in the README." />
      <LoginForm next={next} />
    </div>
  );
}
