import { notFound } from "next/navigation";
import { requireMember } from "@/lib/session";
import { Moderation } from "./moderation";
export default async function AdminPage() {
  if ((await requireMember()).role !== "admin") notFound();
  return <Moderation />;
}
