import { useSuspenseQuery } from "@tanstack/react-query";
import { useViewerId } from "@/lib/hooks/use-viewer-id";
import { messageQueries } from "@/lib/queries/messages";

export function useConversations() {
  return useSuspenseQuery({
    ...messageQueries.conversations(useViewerId()),
    refetchInterval: 30000,
  }).data;
}
