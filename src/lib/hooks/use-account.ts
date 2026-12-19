import { useSuspenseQuery } from "@tanstack/react-query";
import { useViewerId } from "@/lib/hooks/use-viewer-id";
import { accountQueries } from "@/lib/queries/account";

export function useAccount() {
  return useSuspenseQuery({
    ...accountQueries.detail(useViewerId()),
    refetchInterval: 30000,
  }).data;
}
