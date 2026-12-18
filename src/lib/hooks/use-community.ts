import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import type { EntryFilter } from "@/lib/entries";
import { useApp } from "@/lib/providers/member-provider";
import { queries } from "@/lib/queries/community";
export function useEntries(
  scope: EntryFilter["scope"],
  target = "",
  count = 30,
) {
  const { me } = useApp();
  const live = scope === "chat" || scope === "dm";
  return useSuspenseQuery({
    ...queries.entries(me.id, { scope, target, count }),
    refetchInterval: live ? 3000 : 12000,
  }).data;
}
export function useComments(target: string, enabled: boolean) {
  const { me } = useApp();
  return useQuery({
    ...queries.entries(me.id, { scope: "comments", target, count: 30 }),
    enabled,
    refetchInterval: enabled ? 12000 : false,
    staleTime: 0,
  });
}
export function useRooms(live = false) {
  const { me } = useApp();
  return useSuspenseQuery({
    ...queries.rooms(me.id),
    refetchInterval: live ? 3000 : 12000,
  }).data;
}
export function useDirectory() {
  const { me } = useApp();
  return useSuspenseQuery({
    ...queries.directory(me.id),
    refetchInterval: 12000,
  }).data;
}
export function useReports() {
  const { me } = useApp();
  return useSuspenseQuery({ ...queries.reports(me.id), refetchInterval: 12000 })
    .data;
}
