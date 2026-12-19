import { createQueryKeys } from "@lukemorales/query-key-factory";
import { getReports } from "@/lib/actions/reports";
import { afterRender } from "@/lib/queries/after-render";

export const reportQueries = createQueryKeys("reports", {
  list: (viewerId: string) => ({
    queryKey: [viewerId],
    queryFn: () => afterRender(() => getReports()),
  }),
});
