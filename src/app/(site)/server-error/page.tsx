import Link from "next/link";
import { PageIntro } from "@/components/bits";

export const metadata = { title: "If a page fails" };

export default function ServerErrorPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="If a page fails"
        title="There is no 500 route"
        lede="When a view breaks, Peak Slip shows the error screen for that page. This address explains that, and it is not an error itself."
      />
      <p>
        Retry the page. If the slip still will not load, sign in again. A failed render is not a peak-flow result and
        it does not say seek care.
      </p>
      <p>
        <Link className="btn" href="/">
          Home
        </Link>
      </p>
    </div>
  );
}
