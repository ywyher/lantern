import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { accountQueries } from "@/lib/queries/account";
import { entryQueries } from "@/lib/queries/entries";
import { messageQueries } from "@/lib/queries/messages";
import type { LiveEvent } from "@/types/live";

/** Refetches chats and direct messages as soon as the server says they changed. */
export function useLiveUpdates(viewerId: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    let source: EventSource | undefined;
    const refresh = (queryKey: readonly unknown[]) =>
      queryClient.invalidateQueries({ queryKey });

    // Anything sent while disconnected was missed, so catch up when ready.
    const handleReady = () => {
      refresh([...entryQueries.list._def, viewerId, "dm"]);
      refresh([...entryQueries.list._def, viewerId, "chat"]);
      refresh(messageQueries._def);
      refresh(accountQueries._def);
    };
    const handleMessage = ({ data }: MessageEvent<string>) => {
      const event = JSON.parse(data) as LiveEvent;
      if (event.type === "chat") {
        refresh([...entryQueries.list._def, viewerId, "chat", event.space]);
        return;
      }
      refresh([...entryQueries.list._def, viewerId, "dm", event.room]);
      refresh(messageQueries._def);
      refresh(accountQueries._def);
    };
    // Hidden tabs disconnect, so they do not keep a server function running.
    const handleVisibility = () => {
      if (document.hidden) {
        source?.close();
        source = undefined;
      } else if (!source) {
        source = new EventSource("/api/live");
        source.addEventListener("ready", handleReady);
        source.onmessage = handleMessage;
      }
    };
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      source?.close();
    };
  }, [queryClient, viewerId]);
}
