import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Journal desk" };

export default async function AdminBlogPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("blog.write");
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <>
      <PageIntro kicker="Journal" title="Posts" lede="Published notes appear on the public journal." />
      <Flash saved={query.saved} />
      <p>
        <Link className="btn" href="/admin/blog/new">
          New post
        </Link>
      </p>
      <ul>
        {posts.map((post) => (
          <li key={post.id}>
            <Link href={`/admin/blog/${post.id}`}>{post.title}</Link>
            <span className="muted"> · {post.published ? "published" : "draft"} · /{post.slug}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
