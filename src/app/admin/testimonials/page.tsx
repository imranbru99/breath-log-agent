import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deleteTestimonial, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Quotes" };

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageIntro kicker="Quotes" title="Home page lines" lede="Keep quotes about logging a number. Do not claim a medical result." />
      <Flash saved={query.saved} error={query.error} />
      <form className="fields" action={saveTestimonial}>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Role
          <input name="role" />
        </label>
        <label>
          Quote
          <textarea name="quote" required minLength={12} />
        </label>
        <label>
          Sort
          <input name="sortOrder" type="number" defaultValue={rows.length + 1} />
        </label>
        <label className="check">
          <input type="checkbox" name="published" defaultChecked />
          <span>Published</span>
        </label>
        <button className="btn" type="submit">
          Add quote
        </button>
      </form>
      <div className="stack" style={{ marginTop: "1.5rem" }}>
        {rows.map((row) => (
          <article className="card" key={row.id}>
            <form className="fields" action={saveTestimonial}>
              <input type="hidden" name="id" value={row.id} />
              <label>
                Name
                <input name="name" defaultValue={row.name} />
              </label>
              <label>
                Role
                <input name="role" defaultValue={row.role} />
              </label>
              <label>
                Quote
                <textarea name="quote" defaultValue={row.quote} />
              </label>
              <label>
                Sort
                <input name="sortOrder" type="number" defaultValue={row.sortOrder} />
              </label>
              <label className="check">
                <input type="checkbox" name="published" defaultChecked={row.published} />
                <span>Published</span>
              </label>
              <button className="btn" type="submit">
                Save
              </button>
            </form>
            <form action={deleteTestimonial}>
              <input type="hidden" name="id" value={row.id} />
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
