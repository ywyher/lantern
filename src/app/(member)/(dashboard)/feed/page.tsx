"use client";
import Link from "next/link";
import { parseAsStringLiteral, useQueryState } from "nuqs";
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
  const sorts = ["new", "top", "personal"] as const;
  const [sort, setSort] = useQueryState(
    "sort",
    parseAsStringLiteral(sorts).withDefault("new"),
  );
  const labels = {
    new: t("sortNew"),
    top: t("sortTop"),
    personal: t("sortPersonal"),
  };
  const hints = {
    new: t("newHint"),
    top: t("topHint"),
    personal: t("personalHint"),
  };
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
        include: tab !== "Following" || (i.uid !== me.id && (follow || friend)),
        score:
          sort === "new"
            ? 0
            : sort === "top"
              ? i.hearts + i.hugs + i.replies
              : rank(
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
      (tab !== "Following" ||
        (i.uid !== me.id && friends.includes(i.uid || ""))),
  );
  return (
    <>
      <div className="between">
        <h1>{t("feed")}</h1>
        {tabs}
      </div>
      <Composer op="post" done={() => void setSort("new")} />
      <div className="between feed-sort">
        <fieldset className="sort-options" aria-label={t("sortFeed")}>
          {sorts.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={sort === s}
              onClick={() => void setSort(s)}
            >
              {labels[s]}
            </button>
          ))}
        </fieldset>
        <small>{hints[sort]}</small>
      </div>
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
