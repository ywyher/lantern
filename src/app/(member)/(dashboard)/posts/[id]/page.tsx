import { notFound } from "next/navigation";
import PostDiscussion from "@/app/(member)/(dashboard)/posts/[id]/components/post-discussion";
import { entries } from "@/lib/db/queries/entries";
import { requireMember } from "@/lib/session";

export default async function PostDiscussionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const viewer = await requireMember();
  const [post] = await entries(viewer.id, {
    scope: "post",
    target: id,
    count: 1,
  });
  if (!post) notFound();
  return <PostDiscussion id={id} />;
}
