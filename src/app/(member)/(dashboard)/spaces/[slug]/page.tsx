import { notFound } from "next/navigation";
import { slug, spaces } from "@/lib/community";
import { Space } from "./space";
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
