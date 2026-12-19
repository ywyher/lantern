import { useSuspenseQuery } from "@tanstack/react-query";
import { useViewerId } from "@/lib/hooks/use-viewer-id";
import { memberQueries } from "@/lib/queries/members";

export function useDirectory() {
  return useSuspenseQuery({
    ...memberQueries.directory(useViewerId()),
    refetchInterval: 30000,
  }).data;
}
