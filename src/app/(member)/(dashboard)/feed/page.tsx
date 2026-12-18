"use client";
import Link from "next/link";
import { Composer } from "@/components/composer/composer";
import { Entries } from "@/components/entries/entries";
import { useEntries, useRooms } from "@/lib/hooks/use-community";
import { useTabs } from "@/lib/hooks/use-tabs";
import { rank } from "@/lib/policy";
import { useApp } from "@/lib/providers/member-provider";
export default function FeedPage() {
  const { me, profile, spaces: followed, t } = useApp();
  const rooms = useRooms();
  const items = useEntries("feed");
  const { tab, tabs } = useTabs("Everyone", "Following");
  const friends = rooms
    .filter((r) => r.friends)
    .map((r) => (r.sender === me.id ? r.recipient : r.sender));
  const posts = items
    .filter((i) => i.kind === "post")
    .map((i) => {
      const follow = followed.includes(i.space || ""),
        friend = friends.includes(i.uid || "");
      return {
        i,
        include: tab !== "Following" || follow || friend || i.uid === me.id,
        score: rank(
          Date.parse(i.created),
          follow,
          friend,
          profile?.intents || [],
          i.body,
          i.replies,
        ),
      };
    })
    .filter((e) => e.include)
    .sort((a, b) => b.score - a.score)
    .map((e) => e.i);
  const wins = items.filter(
    (i) =>
      i.kind === "win" &&
      i.shared &&
      (tab !== "Following" || friends.includes(i.uid || "") || i.uid === me.id),
  );
  return (
    <>
      <div className="between">
        <h1>{t("feed")}</h1>
        {tabs}
      </div>
      <Composer op="post" />
      {posts.length === 0 && wins.length === 0 && tab === "Following" ? (
        <section className="empty">
          <p>{t("emptyFeed")}</p>
          <Link className="chip" href="/spaces">
            {t("spaces")}
          </Link>
        </section>
      ) : (
        (posts.length > 0 || !wins.length) && (
          <Entries list={posts.slice(0, 2)} />
        )
      )}
      {wins.length > 0 && (
        <section className="wins stack">
          <h2>{t("smallWins")}</h2>
          <Entries list={wins} />
        </section>
      )}
      {posts.length > 2 && <Entries list={posts.slice(2)} />}
    </>
  );
}
