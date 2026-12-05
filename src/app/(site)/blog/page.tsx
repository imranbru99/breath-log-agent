import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";

export const metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <div className="wrap" style={{ padding: "2rem 0" }}>
      <PageIntro kicker="Journal" title="Notes on the percent" lede="Short writing about how the slip scores a number. Not a care guide." />
      <div className="stack">
        {posts.map((post) => (
          <article className="card" key={post.id}>
            <p className="kicker">{formatDay(post.publishedAt)} · {post.authorName}</p>
            <h2>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.excerpt}</p>
          </article>
        ))}
        {posts.length === 0 ? <p className="muted">No published notes yet.</p> : null}
      </div>
    </div>
  );
}
