import { PageIntro } from "@/components/bits";
import { RegisterForm } from "@/components/forms";

export const metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Register"
        title="Start with an empty best"
        lede="A new slip opens on the member role. You will set a personal best before the first number can be scored."
      />
      <RegisterForm />
    </div>
  );
}
