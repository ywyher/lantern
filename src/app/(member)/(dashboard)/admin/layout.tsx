import { notFound } from "next/navigation";
import { requireMember } from "@/lib/session";
import { AdminNav } from "./admin-nav";
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if ((await requireMember()).role !== "admin") notFound();
  return (
    <>
      <AdminNav />
      {children}
    </>
  );
}
