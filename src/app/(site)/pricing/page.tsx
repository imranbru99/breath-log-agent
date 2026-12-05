import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata = { title: "Plans" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Plans"
        title="A slip, a desk, or an office"
        lede="Prices are for the software. They do not buy a clinical service."
      />
      <div className="grid-3">
        {plans.map((plan) => (
          <article className="card" key={plan.id} style={plan.highlighted ? { borderColor: "var(--air)" } : undefined}>
            <p className="kicker">{plan.period}</p>
            <h2>{plan.name}</h2>
            <p>
              <strong>{plan.price}</strong>
            </p>
            <p>{plan.description}</p>
            <ul>
              {plan.features
                .split("|")
                .map((item) => item.trim())
                .filter(Boolean)
                .map((item) => (
                  <li key={item}>{item}</li>
                ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
