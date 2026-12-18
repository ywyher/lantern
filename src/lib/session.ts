import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { translate } from "./locale";
import { member } from "./member";
export const currentMember = cache(async () => member(await headers()));
export async function requireMember() {
  const user = await currentMember();
  if (!user) redirect("/login");
  return user;
}
export const language = cache(
  async () => (await cookies()).get("lang")?.value === "ar",
);
export async function translations() {
  return translate(await language());
}
