import { notFound } from "next/navigation";
import db from "@/lib/db";
import { user } from "@/lib/db/schema";
import { requireMember } from "@/lib/session";
import { UserList } from "./user-list";
export default async function UsersPage() {
  if ((await requireMember()).role !== "admin") notFound();
  const users = await db
    .select({ name: user.name, role: user.role, banned: user.banned })
    .from(user)
    .orderBy(user.name);
  return <UserList users={users} />;
}
