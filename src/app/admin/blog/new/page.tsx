import { PageIntro } from "@/components/bits";
import { PostForm } from "@/components/forms";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New post" };

export default async function NewPostPage() {
  const actor = await requirePermission("blog.write");
  return (
    <>
      <PageIntro kicker="Journal" title="Write a note" lede="Keep it about the percent and the limits of the slip." />
      <PostForm post={{ id: "", title: "", slug: "", excerpt: "", content: "", authorName: actor.name, published: false }} />
    </>
  );
}
