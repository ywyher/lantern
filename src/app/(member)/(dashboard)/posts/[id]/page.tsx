import { notFound } from "next/navigation";
import { entries } from "@/lib/db/queries/entries";
import { requireMember } from "@/lib/session";
import { Discussion } from "./discussion";
export default async function PostPage({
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
  return <Discussion id={id} />;
}
