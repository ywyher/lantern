import DiscussionPage from "@/components/entries/discussion-page";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DiscussionPage id={id} scope="sharedWin" />;
}
