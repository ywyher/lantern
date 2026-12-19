import { createQueryKeys } from "@lukemorales/query-key-factory";
import { getAccount } from "@/lib/actions/account";
import { afterRender } from "@/lib/queries/after-render";

export const accountQueries = createQueryKeys("account", {
  detail: (viewerId: string) => ({
    queryKey: [viewerId],
    queryFn: () => afterRender(() => getAccount()),
  }),
});
