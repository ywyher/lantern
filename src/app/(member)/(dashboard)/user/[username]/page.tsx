import UserProfile from "@/app/(member)/(dashboard)/user/[username]/components/user-profile";

export default async function UserPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  return <UserProfile username={decodeURIComponent(username)} />;
}
