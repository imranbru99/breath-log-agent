import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deletePlan, savePlan } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Plans desk" };

export default async function PricingAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageIntro kicker="Plans" title="Pricing copy" lede="Separate features with a vertical bar." />
      <Flash saved={query.saved} error={query.error} />
      <form className="fields" action={savePlan}>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Price
          <input name="price" required />
        </label>
        <label>
          Period
          <input name="period" defaultValue="per month" />
        </label>
        <label>
          Description
          <textarea name="description" />
        </label>
        <label>
          Features
          <textarea name="features" placeholder="One line | Another line" />
        </label>
        <label>
          Sort
          <input name="sortOrder" type="number" defaultValue={plans.length + 1} />
        </label>
        <label className="check">
          <input type="checkbox" name="highlighted" />
          <span>Highlighted</span>
        </label>
        <button className="btn" type="submit">
          Add plan
        </button>
      </form>
      <div className="stack" style={{ marginTop: "1.5rem" }}>
        {plans.map((plan) => (
          <article className="card" key={plan.id}>
            <form className="fields" action={savePlan}>
              <input type="hidden" name="id" value={plan.id} />
              <label>
                Name
                <input name="name" defaultValue={plan.name} />
              </label>
              <label>
                Price
                <input name="price" defaultValue={plan.price} />
              </label>
              <label>
                Period
                <input name="period" defaultValue={plan.period} />
              </label>
              <label>
                Description
                <textarea name="description" defaultValue={plan.description} />
              </label>
              <label>
                Features
                <textarea name="features" defaultValue={plan.features} />
              </label>
              <label>
                Sort
                <input name="sortOrder" type="number" defaultValue={plan.sortOrder} />
              </label>
              <label className="check">
                <input type="checkbox" name="highlighted" defaultChecked={plan.highlighted} />
                <span>Highlighted</span>
              </label>
              <button className="btn" type="submit">
                Save
              </button>
            </form>
            <form action={deletePlan}>
              <input type="hidden" name="id" value={plan.id} />
              <button className="btn btn-ghost" type="submit">
                Remove
              </button>
            </form>
          </article>
        ))}
      </div>
    </>
  );
}
