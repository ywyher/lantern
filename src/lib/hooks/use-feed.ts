import { useAccount } from "@/lib/hooks/use-account";
import { useConversations } from "@/lib/hooks/use-conversations";
import { useEntries } from "@/lib/hooks/use-entries";
import { type FeedSort, isFollowed, sortPosts } from "@/lib/utils/feed";

export function useFeed({
  onlyFollowing,
  sort,
}: {
  onlyFollowing: boolean;
  sort: FeedSort;
}) {
  const { me, profile, spaces } = useAccount();
  const conversations = useConversations();
  const entries = useEntries("feed");
  const context = {
    viewerId: me.id,
    followedSpaces: spaces,
    friendIds: conversations
      .filter((room) => room.friends)
      .map((room) => (room.sender === me.id ? room.recipient : room.sender)),
    intents: profile?.intents ?? [],
  };
  const visible = onlyFollowing
    ? entries.filter((entry) => isFollowed(entry, context))
    : entries;
  return {
    posts: sortPosts(
      visible.filter((entry) => entry.kind === "post"),
      sort,
      context,
    ),
    wins: visible.filter((entry) => entry.kind === "win"),
  };
}
