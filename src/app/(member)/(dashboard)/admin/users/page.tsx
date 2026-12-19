import { notFound } from "next/navigation";
import UserList from "@/app/(member)/(dashboard)/admin/users/components/user-list";
import db from "@/lib/db";
import { user } from "@/lib/db/schema";
import { requireMember } from "@/lib/session";
export default async function UsersPage() {
  if ((await requireMember()).role !== "admin") notFound();
  const users = await db
    .select({ name: user.name, role: user.role, banned: user.banned })
    .from(user)
    .orderBy(user.name);
  return <UserList users={users} />;
}
