import { createQueryKeys } from "@lukemorales/query-key-factory";
import { getDirectory } from "@/lib/actions/members";
import { afterRender } from "@/lib/queries/after-render";

export const memberQueries = createQueryKeys("members", {
  directory: (viewerId: string) => ({
    queryKey: [viewerId],
    queryFn: () => afterRender(() => getDirectory()),
  }),
});
