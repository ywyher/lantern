import { createQueryKeys } from "@lukemorales/query-key-factory";
import { getEntries } from "@/lib/actions/entries";
import type { EntryFilter } from "@/lib/entries";
import { afterRender } from "@/lib/queries/after-render";

export const entryQueries = createQueryKeys("entries", {
  list: (viewerId: string, { scope, target, count }: EntryFilter) => ({
    queryKey: [viewerId, scope, target, count],
    queryFn: () => afterRender(() => getEntries({ scope, target, count })),
  }),
});
