import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import Dashboard from "@/components/dashboard/dashboard";
import db from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { requireMember } from "@/lib/session";
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireMember();
  const [profile] = await db
    .select({ id: profiles.uid })
    .from(profiles)
    .where(eq(profiles.uid, user.id));
  if (!profile) redirect("/onboarding");
  return <Dashboard>{children}</Dashboard>;
}
