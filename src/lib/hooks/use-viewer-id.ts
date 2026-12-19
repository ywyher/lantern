import { useMemberStore } from "@/lib/stores/member-store";

/** The signed-in member's ID. Only use this inside the member layout. */
export function useViewerId() {
  const viewerId = useMemberStore((state) => state.viewerId);
  if (!viewerId) throw new Error("No member is signed in");
  return viewerId;
}
