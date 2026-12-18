import { createQueryKeys } from "@lukemorales/query-key-factory";
import ky from "ky";
import type { State } from "@/types/community";
export const communityQueries = createQueryKeys("community", {
  page: (space: string, count: number) => ({
    queryKey: [space, count],
    queryFn: () =>
      ky
        .get("/api/community", { searchParams: { space, count }, retry: 0 })
        .json<State>(),
  }),
});
