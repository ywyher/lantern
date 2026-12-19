"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useLiveUpdates } from "@/lib/hooks/use-live-updates";
import { translate } from "@/lib/locale";
import { accountQueries } from "@/lib/queries/account";
import { useMemberStore } from "@/lib/stores/member-store";

/** Waits for the signed-in member, so pages below can rely on having one. */
export function MemberGate({
  viewerId,
  ar,
  children,
}: {
  viewerId: string;
  ar: boolean;
  children: React.ReactNode;
}) {
  const t = translate(ar);
  const isReady = useMemberStore(
    (state) => state.viewerId === viewerId && state.ar === ar,
  );
  const setMember = useMemberStore((state) => state.setMember);
  const { data, isError } = useQuery({
    ...accountQueries.detail(viewerId),
    retry: false,
  });
  useLiveUpdates(viewerId);

  useEffect(() => setMember({ viewerId, ar }), [setMember, viewerId, ar]);

  if ((isError && !data) || (data && data.me.id !== viewerId))
    return (
      <main className="mx-auto my-12 flex w-full max-w-lg flex-col gap-5">
        <p>{t("loadError")}</p>
        <Link href="/login">{t("retry")}</Link>
      </main>
    );
  if (!data || !isReady)
    return (
      <main className="mx-auto my-12 w-full max-w-lg" aria-busy="true">
        <Skeleton className="h-40 rounded-2xl" />
      </main>
    );
  return children;
}
