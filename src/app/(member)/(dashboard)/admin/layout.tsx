import { notFound } from "next/navigation";
import AdminNav from "@/app/(member)/(dashboard)/admin/components/admin-nav";
import { requireMember } from "@/lib/session";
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
