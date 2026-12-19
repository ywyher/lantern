import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import type { EntryFilter } from "@/lib/entries";
import { useViewerId } from "@/lib/hooks/use-viewer-id";
import { entryQueries } from "@/lib/queries/entries";

export function useEntries(
  scope: EntryFilter["scope"],
  target = "",
  count = 30,
) {
  return useSuspenseQuery({
    ...entryQueries.list(useViewerId(), { scope, target, count }),
    refetchInterval: 30000,
  }).data;
}

export function useComments(target: string, enabled: boolean) {
  return useQuery({
    ...entryQueries.list(useViewerId(), {
      scope: "comments",
      target,
      count: 30,
    }),
    enabled,
    refetchInterval: 30000,
    staleTime: 0,
  });
}
