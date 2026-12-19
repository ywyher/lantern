"use client";
import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import DeleteEntry from "@/components/entry/delete-entry";
import EditEntry from "@/components/entry/edit-entry";
import EntryHeader from "@/components/entry/entry-header";
import EntryText from "@/components/entry/entry-text";
import Media from "@/components/entry/media";
import Reactions from "@/components/entry/reactions";
import ReportEntry from "@/components/entry/report-entry";
import { Button } from "@/components/ui/button";
import { slug, spaces } from "@/lib/community";
import { useTranslation } from "@/lib/hooks/use-translation";
import { useViewerId } from "@/lib/hooks/use-viewer-id";
import type { Entry } from "@/types/community";

export default function PostCard({
  post,
  showCommentsLink = true,
}: {
  post: Entry;
  showCommentsLink?: boolean;
}) {
  const { t } = useTranslation();
  const isOwner = post.uid === useViewerId();
  const [isEditing, setIsEditing] = useState(false);
  const space = spaces.find((name) => slug(name) === post.space);

  return (
    <article id={post.id} className="flex flex-col gap-3 border-b pb-5">
      <EntryHeader uid={post.uid} created={post.created}>
        {space && (
          <Link
            href={`/spaces/${post.space}`}
            className="font-semibold hover:text-primary"
          >
            {t.label(space)}
          </Link>
        )}
      </EntryHeader>
      {isEditing ? (
        <EditEntry
          id={post.id}
          body={post.body}
          onClose={() => setIsEditing(false)}
        />
      ) : (
        <EntryText>{post.body}</EntryText>
      )}
      {post.source && <Media source={post.source} alt={post.alt} />}
      <div className="flex flex-wrap items-center gap-2">
        <Reactions entry={post} />
        {showCommentsLink && (
          <Button asChild variant="ghost" size="sm">
            <Link prefetch={false} href={`/posts/${post.id}`}>
              <MessageCircle />
              {t("comments")} {post.replies}
            </Link>
          </Button>
        )}
        {isOwner ? (
          <>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(true)}
            >
              {t("edit")}
            </Button>
            <DeleteEntry id={post.id} />
          </>
        ) : (
          <ReportEntry id={post.id} />
        )}
      </div>
    </article>
  );
}
