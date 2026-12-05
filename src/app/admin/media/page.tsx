import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Media" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageIntro kicker="Media" title="Register" lede="Paths start with a slash. The air mark lives at /mark.svg." />
      <Flash saved={query.saved} error={query.error} />
      <form className="fields" action={saveMedia}>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Path
          <input name="path" required placeholder="/mark.svg" />
        </label>
        <label>
          MIME
          <input name="mime" defaultValue="image/svg+xml" />
        </label>
        <label>
          Note
          <input name="note" />
        </label>
        <button className="btn" type="submit">
          Add media
        </button>
      </form>
      <div className="stack" style={{ marginTop: "1.5rem" }}>
        {rows.map((row) => (
          <article className="card" key={row.id}>
            <form className="fields" action={saveMedia}>
              <input type="hidden" name="id" value={row.id} />
              <label>
                Name
                <input name="name" defaultValue={row.name} />
              </label>
              <label>
                Path
                <input name="path" defaultValue={row.path} />
              </label>
              <label>
                MIME
                <input name="mime" defaultValue={row.mime} />
              </label>
              <label>
                Note
                <input name="note" defaultValue={row.note} />
              </label>
              <button className="btn" type="submit">
                Save
              </button>
            </form>
            <form action={deleteMedia}>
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
