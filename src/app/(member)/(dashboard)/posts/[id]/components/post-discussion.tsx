"use client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import Comments from "@/components/comments/comments";
import PostCard from "@/components/posts/post-card";
import { Button } from "@/components/ui/button";
import { useEntries } from "@/lib/hooks/use-entries";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function PostDiscussion({ id }: { id: string }) {
  const { t } = useTranslation();
  const [post] = useEntries("post", id, 1);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>{t("discussion")}</h1>
        <Button asChild variant="ghost">
          <Link href="/feed">
            <ArrowLeft className="rtl:rotate-180" />
            {t("feed")}
          </Link>
        </Button>
      </div>
      {post ? (
        <>
          <PostCard post={post} showCommentsLink={false} />
          <Comments entryId={id} />
        </>
      ) : (
        <p>{t("unavailableItem")}</p>
      )}
    </>
  );
}
