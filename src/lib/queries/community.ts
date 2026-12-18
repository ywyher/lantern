import { createQueryKeys } from "@lukemorales/query-key-factory";
import ky from "ky";
import type { EntryFilter } from "@/lib/entries";
import type {
  Account,
  Directory,
  Entry,
  Report,
  Room,
} from "@/types/community";
export const queries = createQueryKeys("member", {
  account: (viewer: string) => ({
    queryKey: [viewer],
    queryFn: () => ky.get("/api/account").json<Account>(),
  }),
  directory: (viewer: string) => ({
    queryKey: [viewer],
    queryFn: () => ky.get("/api/directory").json<Directory>(),
  }),
  rooms: (viewer: string) => ({
    queryKey: [viewer],
    queryFn: () => ky.get("/api/conversations").json<Room[]>(),
  }),
  reports: (viewer: string) => ({
    queryKey: [viewer],
    queryFn: () => ky.get("/api/reports").json<Report[]>(),
  }),
  entries: (viewer: string, filter: EntryFilter) => ({
    queryKey: [viewer, filter],
    queryFn: () =>
      ky.get("/api/entries", { searchParams: filter }).json<Entry[]>(),
  }),
});
