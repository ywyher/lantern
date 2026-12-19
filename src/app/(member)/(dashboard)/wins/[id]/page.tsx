import { notFound } from "next/navigation";
import WinDiscussion from "@/app/(member)/(dashboard)/wins/[id]/components/win-discussion";
import { entries } from "@/lib/db/queries/entries";
import { requireMember } from "@/lib/session";

export default async function WinDiscussionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const viewer = await requireMember();
  const [win] = await entries(viewer.id, {
    scope: "sharedWin",
    target: id,
    count: 1,
  });
  if (!win) notFound();
  return <WinDiscussion id={id} />;
}
