"use client";
import SpaceChat from "@/app/(member)/(dashboard)/spaces/[slug]/components/space-chat";
import SpacePosts from "@/app/(member)/(dashboard)/spaces/[slug]/components/space-posts";
import FollowSpace from "@/components/follow-space";
import TabBar from "@/components/tab-bar";
import { useTabs } from "@/lib/hooks/use-tabs";
import { useTranslation } from "@/lib/hooks/use-translation";

const tabs = ["Posts", "Chat"] as const;

export default function Space({
  space,
  title,
}: {
  space: string;
  title: string;
}) {
  const { t } = useTranslation();
  const [tab, setTab] = useTabs(tabs);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>{t.label(title)}</h1>
        <FollowSpace space={space} />
      </div>
      <TabBar
        label={t.label(title)}
        tabs={tabs.map((value) => ({ value, label: t.label(value) }))}
        value={tab}
        onChange={setTab}
      />
      {tab === "Chat" ? (
        <SpaceChat space={space} />
      ) : (
        <SpacePosts space={space} />
      )}
    </>
  );
}
