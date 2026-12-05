import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { PostForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { deletePost } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export const metadata = { title: "Edit post" };

export default async function EditPostPage({ params, searchParams }: Props) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <>
      <PageIntro kicker="Journal" title={post.title} />
      <Flash saved={query.saved} error={query.error} />
      <PostForm post={post} />
      <form action={deletePost}>
        <input type="hidden" name="id" value={post.id} />
        <label className="check">
          <input type="checkbox" name="confirm" />
          <span>Confirm removal of this post</span>
        </label>
        <button className="btn btn-ghost" type="submit">
          Delete post
        </button>
      </form>
    </>
  );
}
