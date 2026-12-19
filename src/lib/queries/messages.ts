import { createQueryKeys } from "@lukemorales/query-key-factory";
import { getConversations } from "@/lib/actions/messages";
import { afterRender } from "@/lib/queries/after-render";

export const messageQueries = createQueryKeys("messages", {
  conversations: (viewerId: string) => ({
    queryKey: [viewerId],
    queryFn: () => afterRender(() => getConversations()),
  }),
});
