import { notFound } from "next/navigation";
import Space from "@/app/(member)/(dashboard)/spaces/[slug]/components/space";
import { slug, spaces } from "@/lib/community";
export default async function SpacePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug: space } = await params;
  const title = spaces.find((s) => slug(s) === space);
  if (!title) notFound();
  return <Space space={space} title={title} />;
}
