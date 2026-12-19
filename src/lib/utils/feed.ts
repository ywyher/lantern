import { rank } from "@/lib/policy";
import type { Entry } from "@/types/community";

export const feedSorts = ["new", "top", "personal"] as const;
export type FeedSort = (typeof feedSorts)[number];

type FeedContext = {
  viewerId: string;
  followedSpaces: string[];
  friendIds: string[];
  intents: string[];
};

/** Posts in followed spaces or by friends, leaving out the viewer's own. */
export function isFollowed(entry: Entry, context: FeedContext) {
  if (entry.uid === context.viewerId) return false;
  return (
    context.followedSpaces.includes(entry.space ?? "") ||
    context.friendIds.includes(entry.uid ?? "")
  );
}

/** Expects newest first, and keeps that order for equal scores. */
export function sortPosts(
  posts: Entry[],
  sort: FeedSort,
  { followedSpaces, friendIds, intents }: FeedContext,
) {
  if (sort === "new") return posts;
  const score = (post: Entry) =>
    sort === "top"
      ? post.hearts + post.hugs + post.replies
      : rank(
          Date.parse(post.created),
          followedSpaces.includes(post.space ?? ""),
          friendIds.includes(post.uid ?? ""),
          intents,
          post.body,
          post.replies,
        );
  return posts
    .map((post) => ({ post, score: score(post) }))
    .sort((a, b) => b.score - a.score)
    .map(({ post }) => post);
}
