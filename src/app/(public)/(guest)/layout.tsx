import { redirect } from "next/navigation";
import { currentMember } from "@/lib/session";
export default async function GuestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (await currentMember()) redirect("/feed");
  return children;
}
