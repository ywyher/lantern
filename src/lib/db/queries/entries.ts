import { sql } from "drizzle-orm";
import type { EntryFilter } from "@/lib/entries";
import { visible } from "@/lib/policy";
import type { Entry } from "@/types/community";
import db from "../index";
export async function entries(
  v: string,
  { scope, target, count }: EntryFilter,
) {
  const filters = {
    sharedWin: sql`kind='win' and shared and id=${target}`,
    post: sql`kind='post' and id=${target}`,
    feed: sql`kind='post' or (kind='win' and shared)`,
    space: sql`kind='post' and space=${target}`,
    chat: sql`kind='chat' and space=${target}`,
    comments: sql`kind='comment' and root=${target}`,
    // visible_content stores the conversation ID in the space column.
    dm: sql`kind='dm' and space=${target}`,
    profile: sql`uid=${target} and (
      kind='post'
      or (kind='win' and shared)
      or (kind='letter' and shared and not anon)
    )`,
    wins: sql`kind='win' and uid=${v}`,
    letters: sql`kind='letter' and uid=${v}`,
    sharedLetters: sql`kind='letter' and shared`,
  };
  const items = (
    await db.execute<Entry>(sql`with permitted as (select * from ${visible(v)}),
page as (select * from permitted where ${filters[scope]} order by created desc ${scope === "chat" ? sql`limit ${count}` : sql.empty()})
 select c.id,case when c.anon and c.uid<>${v} then null else c.uid end as uid,
 c.kind,c.body,c.created,case when c.kind <> 'dm' then c.space end as space,
 case when c.kind='dm' then c.space else c.root end as root,c.parent,c.shared,c.anon,c.day,c.note,coalesce(i.source,a.source) as source,coalesce(i.alt_text,a.alt_text) alt,
 (select count(*)::int from reactions where target=c.id and kind='❤️') hearts,
 (select count(*)::int from reactions where target=c.id and kind='🤗') hugs,
(select count(*)::int from permitted where kind='comment' and root=c.id) as replies,
 (select kind from reactions where target=c.id and uid=${v}) mine
 from page c left join post_images i on c.id=i.post_id left join comment_attachments a on c.id=a.comment_id order by created desc`)
  ).rows;
  return items;
}
