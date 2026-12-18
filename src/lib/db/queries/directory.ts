import { sql } from "drizzle-orm";
import type { Profile } from "@/lib/community";
import { match, publicProfile } from "@/lib/policy";
import type { Person } from "@/types/community";
import db from "../index";
export async function directory(v: string) {
  const people = (
    await db.execute<Omit<Person, "data"> & { data: Profile }>(
      sql`select u.id,u.name,
 (select source from profile_media where uid=u.id and field='image') as image,
 (select source from profile_media where uid=u.id and field='banner') as banner,
 case when p.uid is null or u.id=${v} then p.data
 else jsonb_build_object('avatar',p.data->'avatar','bio',p.data->'bio','visible',p.data->'visible','matching',p.data->'matching','messageRequests',p.data->'messageRequests')
 || coalesce((select jsonb_object_agg(k,val) from jsonb_each(p.data) as fields(k,val) where (p.data->'visible') ? k),'{}'::jsonb) end as data,
 array(select space from space_follows where uid=u.id and (uid=${v} or (p.data->'visible') ? 'spaces')) spaces from "user" u left join profiles p on u.id=p.uid where allowed(${v},u.id) and (p.uid is not null or u.id=${v})`,
    )
  ).rows;
  const self = people.find((p) => p.id === v);
  const excluded = (
    await db.execute<{ id: string }>(
      sql`select case when sender=${v} then recipient else sender end id from conversations where ${v} in (sender,recipient)`,
    )
  ).rows.map((r) => r.id);
  const best = self?.data?.matching
    ? people
        .filter(
          (p) => p.data?.matching && p.id !== v && !excluded.includes(p.id),
        )
        .map((p) => ({
          id: p.id,
          score: match(publicProfile(self.data), publicProfile(p.data)).score,
        }))
        .filter((p) => p.score > 0)
        .sort((a, b) => b.score - a.score)[0]
    : undefined;
  return {
    suggested: best?.id,
    people: people
      .filter((p) => p.data)
      .map((p) => ({
        ...p,
        canRequest:
          p.id !== v &&
          p.data.messageRequests === true &&
          !excluded.includes(p.id),
        data: publicProfile(p.data),
      })),
  };
}
