import { useSuspenseQuery } from "@tanstack/react-query";
import { useViewerId } from "@/lib/hooks/use-viewer-id";
import { reportQueries } from "@/lib/queries/reports";

export function useReports() {
  return useSuspenseQuery({
    ...reportQueries.list(useViewerId()),
    refetchInterval: 30000,
  }).data;
}
