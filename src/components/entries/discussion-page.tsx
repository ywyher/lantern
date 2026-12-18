import { notFound } from "next/navigation";
import { entries } from "@/lib/db/queries/entries";
import { requireMember } from "@/lib/session";
import { Discussion } from "./discussion";
export default async function DiscussionPage({
  id,
  scope,
}: {
  id: string;
  scope: "post" | "sharedWin";
}) {
  const viewer = await requireMember();
  const [post] = await entries(viewer.id, {
    scope,
    target: id,
    count: 1,
  });
  if (!post) notFound();
  return <Discussion id={id} scope={scope} />;
}
