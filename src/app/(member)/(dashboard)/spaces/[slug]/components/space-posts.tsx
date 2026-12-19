"use client";
import PostCard from "@/components/posts/post-card";
import PostForm from "@/components/posts/post-form";
import { useEntries } from "@/lib/hooks/use-entries";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function SpacePosts({ space }: { space: string }) {
  const { t } = useTranslation();
  const posts = useEntries("space", space);
  return (
    <>
      <PostForm space={space} />
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
      {!posts.length && (
        <p className="text-muted-foreground">{t("emptyEntries")}</p>
      )}
    </>
  );
}
