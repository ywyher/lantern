"use client";
import Link from "next/link";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import SharedWins from "@/app/(member)/(dashboard)/feed/components/shared-wins";
import PostCard from "@/components/posts/post-card";
import PostForm from "@/components/posts/post-form";
import TabBar from "@/components/tab-bar";
import { Button } from "@/components/ui/button";
import { useFeed } from "@/lib/hooks/use-feed";
import { useTabs } from "@/lib/hooks/use-tabs";
import { useTranslation } from "@/lib/hooks/use-translation";
import { feedSorts } from "@/lib/utils/feed";

const tabs = ["Everyone", "Following"] as const;

export default function FeedPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useTabs(tabs);
  const [sort, setSort] = useQueryState(
    "sort",
    parseAsStringLiteral(feedSorts).withDefault("new"),
  );
  const { posts, wins } = useFeed({ onlyFollowing: tab === "Following", sort });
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
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>{t("feed")}</h1>
        <TabBar
          label={t("feed")}
          tabs={tabs.map((value) => ({ value, label: t.label(value) }))}
          value={tab}
          onChange={setTab}
        />
      </div>
      <PostForm onSuccess={() => setSort("new")} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <TabBar
          label={t("sortFeed")}
          tabs={feedSorts.map((value) => ({ value, label: labels[value] }))}
          value={sort}
          onChange={setSort}
        />
        <p className="text-sm text-muted-foreground">{hints[sort]}</p>
      </div>
      {!posts.length && !wins.length && (
        <section className="flex flex-col items-center gap-4 py-8 text-center">
          <p className="text-muted-foreground">
            {tab === "Following" ? t("emptyFeed") : t("emptyEntries")}
          </p>
          <Button asChild variant="outline">
            <Link href="/spaces">{t("spaces")}</Link>
          </Button>
        </section>
      )}
      {/* Wins sit after the first two posts. */}
      {posts.slice(0, 2).map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
      <SharedWins wins={wins} />
      {posts.slice(2).map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </>
  );
}
