import { sql } from "drizzle-orm";
import type { Entry, Person, Room, State } from "@/types/community";
import type { Profile } from "../community";
import { env } from "../env/server";
import { match, publicProfile, visible } from "../policy";
import db from "./index";
export async function state(
  me: State["me"],
  space: string,
  count: number,
): Promise<State> {
  const v = me.id;
  const people = (
    await db.execute<Omit<Person, "data"> & { data: Profile }>(
      sql`select u.id,u.name,
 case when p.uid is null or u.id=${v} then p.data
 else jsonb_build_object('avatar',p.data->'avatar','bio',p.data->'bio','visible',p.data->'visible','matching',p.data->'matching')
 || coalesce((select jsonb_object_agg(k,val) from jsonb_each(p.data) as fields(k,val) where (p.data->'visible') ? k),'{}'::jsonb) end as data,
 array(select space from space_follows where uid=u.id and (uid=${v} or (p.data->'visible') ? 'spaces')) spaces from "user" u left join profiles p on u.id=p.uid where allowed(${v},u.id) and (p.uid is not null or u.id=${v})`,
    )
  ).rows;
  const self = people.find((p) => p.id === v);
  const items = (
    await db.execute<Entry>(sql`with permitted as (select * from ${visible(v)}),
 page as (select * from permitted where kind!='chat' union all (select * from permitted where kind='chat' and space=${space} order by created desc limit ${count}))
 select c.id,case when c.anon and c.uid<>${v} then null else c.uid end as uid,
 c.kind,c.body,c.created,c.space,c.root,c.parent,c.shared,c.anon,c.day,c.note,coalesce(i.source,a.source) as source,coalesce(i.alt_text,a.alt_text) alt,
 (select count(*)::int from reactions where target=c.id and kind='❤️') hearts,
 (select count(*)::int from reactions where target=c.id and kind='🤗') hugs,
 (select kind from reactions where target=c.id and uid=${v}) mine
 from page c left join post_images i on c.id=i.post_id left join comment_attachments a on c.id=a.comment_id order by created desc`)
  ).rows;
  const rooms = (
    await db.execute<Room>(
      sql`select c.*,p.muted,f.sender friend,f.accepted friends from conversations c join participants p on p.room=c.id left join friendships f on f.room=c.id where p.uid=${v} and not closed and allowed(${v},c.sender) and allowed(${v},c.recipient)`,
    )
  ).rows;
  const notifications = (
    await db.execute<State["notifications"][number]>(
      sql`select id,kind,seen from notices where uid=${v} order by created desc limit 50`,
    )
  ).rows;
  const reports =
    me.role === "admin"
      ? (
          await db.execute<State["reports"][number]>(
            sql`select r.id,r.body,r.action,coalesce(p.body,c.body,l.body,w.body,m.body,s.body) content,coalesce(i.source,a.source) source from reports r left join posts p on p.id=r.target left join comments c on c.id=r.target and (c.win is null or exists(select from wins where id=c.win and shared)) left join letters l on l.id=r.target and l.shared left join wins w on w.id=r.target and w.shared left join messages m on m.id=r.target left join space_messages s on s.id=r.target left join post_images i on p.id=i.post_id left join comment_attachments a on c.id=a.comment_id order by r.created desc`,
          )
        ).rows
      : [];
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
    me,
    klipy: !!env.KLIPY_API_KEY,
    profile: self?.data ?? null,
    spaces: self?.spaces ?? [],
    people: people
      .filter((p) => p.data)
      .map((p) => ({ ...p, data: publicProfile(p.data) })),
    items: items.map((c) => (c.anon && c.uid !== v ? { ...c, uid: null } : c)),
    rooms,
    notifications,
    reports,
  };
}
