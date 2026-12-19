"use client";
import { useState } from "react";
import LetterCard from "@/components/letters/letter-card";
import PostCard from "@/components/posts/post-card";
import TabBar from "@/components/tab-bar";
import WinCard from "@/components/wins/win-card";
import { useEntries } from "@/lib/hooks/use-entries";
import { useTranslation } from "@/lib/hooks/use-translation";

type Tab = "post" | "win" | "letter";

export default function ProfileEntries({ userId }: { userId: string }) {
  const { t } = useTranslation();
  const entries = useEntries("profile", userId);
  const [tab, setTab] = useState<Tab>("post");
  const posts = entries.filter((entry) => entry.kind === "post");
  const wins = entries.filter((entry) => entry.kind === "win");
  const letters = entries.filter((entry) => entry.kind === "letter");
  const lists = { post: posts, win: wins, letter: letters };
  return (
    <>
      <TabBar
        label={t("shared")}
        tabs={[
          { value: "post", label: `${t("posts")} · ${posts.length}` },
          { value: "win", label: `${t("smallWins")} · ${wins.length}` },
          {
            value: "letter",
            label: `${t("sharedLetters")} · ${letters.length}`,
          },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "post" &&
        posts.map((post) => <PostCard key={post.id} post={post} />)}
      {tab === "win" && wins.map((win) => <WinCard key={win.id} win={win} />)}
      {tab === "letter" &&
        letters.map((letter) => <LetterCard key={letter.id} letter={letter} />)}
      {!lists[tab].length && (
        <p className="text-muted-foreground">{t("emptyEntries")}</p>
      )}
    </>
  );
}
