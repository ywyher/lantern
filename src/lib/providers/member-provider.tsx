"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { createContext, useContext } from "react";
import { toast } from "sonner";
import { submitCommand } from "@/lib/actions/community";
import type { Command } from "@/lib/commands";
import { translate } from "@/lib/locale";
import { queries } from "@/lib/queries/community";
import type { Account } from "@/types/community";

type MemberContext = Account & {
  ar: boolean;
  t: ReturnType<typeof translate>;
  act: (command: Command) => Promise<boolean>;
};
const Context = createContext<MemberContext | null>(null);
export function useApp() {
  const member = useContext(Context);
  if (!member) throw Error("Missing MemberProvider");
  return member;
}
export function MemberProvider({
  viewer,
  ar,
  children,
}: {
  viewer: string;
  ar: boolean;
  children: React.ReactNode;
}) {
  const t = translate(ar);
  const client = useQueryClient();
  const { data, isError } = useQuery({
    ...queries.account(viewer),
    refetchInterval: 12000,
    retry: false,
  });
  const mutation = useMutation({
    mutationFn: submitCommand,
    onSuccess: async (_, cmd) => {
      if (cmd.op === "erase") {
        client.clear();
        return;
      }
      if (["block", "remove", "moderate", "share", "suspend"].includes(cmd.op))
        client.removeQueries({ queryKey: queries._def, type: "inactive" });
      await client.invalidateQueries({ queryKey: queries._def });
    },
  });
  async function act(input: Command) {
    try {
      await mutation.mutateAsync(input);
      return true;
    } catch {
      toast.error(t("saveError"));
      return false;
    }
  }
  if (isError || (data && data.me.id !== viewer))
    return (
      <main className="narrow">
        <p>{t("loadError")}</p>
        <Link href="/login">{t("retry")}</Link>
      </main>
    );
  if (!data)
    return (
      <main className="narrow" aria-busy="true">
        <div className="skeleton" />
      </main>
    );
  return (
    <Context.Provider value={{ ...data, t, act, ar }}>
      {children}
    </Context.Provider>
  );
}
