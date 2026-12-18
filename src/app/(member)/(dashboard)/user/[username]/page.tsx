import { Profile } from "@/components/profile/profile";
export default async function MemberPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  return <Profile username={decodeURIComponent(username)} />;
}
