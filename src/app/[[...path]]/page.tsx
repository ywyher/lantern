import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Community } from "@/components/community";
import { PublicPage } from "@/components/public";
import { member } from "@/lib/member";
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const path = (await params).path?.join("/") || "";
  const ar = (await cookies()).get("lang")?.value === "ar";
  if (["learn", "support", "rules", "reset"].includes(path))
    return <PublicPage ar={ar} path={path} />;
  const user = await member(await headers());
  if (["", "join", "login", "forgot"].includes(path)) {
    if (user) redirect("/feed");
    return <PublicPage ar={ar} path={path} />;
  }
  if (!user) redirect("/login");
  if (
    !/^(feed|onboarding|wins|letters(\/public)?|spaces(\/[\w-]+)?|match|messages|notifications|settings|profile|user\/[^/]+|admin)$/.test(
      path,
    ) ||
    (path === "admin" && user.role !== "admin")
  )
    notFound();
  return <Community path={path} ar={ar} />;
}
