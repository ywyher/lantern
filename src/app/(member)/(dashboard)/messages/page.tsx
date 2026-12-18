"use client";
import { useQueryState } from "nuqs";
import { By } from "@/components/avatar";
import { Block } from "@/components/block";
import { Composer } from "@/components/composer/composer";
import { ConfirmButton } from "@/components/confirm-button";
import { Entries } from "@/components/entries/entries";
import { useEntries, useRooms } from "@/lib/hooks/use-community";
import { useApp } from "@/lib/providers/member-provider";
export default function MessagesPage() {
  const { t, me, act } = useApp();
  const rooms = useRooms(true);
  const [room, setRoom] = useQueryState("room");
  const other = (r: (typeof rooms)[number]) =>
    r.sender === me.id ? r.recipient : r.sender;
  const current = rooms.find((r) => r.id === room && r.accepted);
  const items = useEntries("dm", current?.id);
  return (
    <>
      <h1>{t("messages")}</h1>
      {!rooms.length && (
        <a className="chip" href="/match">
          {t("someoneLikeMe")}
        </a>
      )}
      {rooms
        .toSorted((a, b) => Number(b.id === room) - Number(a.id === room))
        .map((r) => (
          <div
            className="between line"
            data-selected={room === r.id || undefined}
            key={r.id}
          >
            <By id={other(r)} />
            <div className="row">
              {r.accepted ? (
                <button
                  className="chip"
                  aria-pressed={room === r.id}
                  type="button"
                  onClick={() => setRoom(r.id)}
                >
                  {r.friends ? `${t("friends")} · ` : ""}
                  {t("chat")}
                </button>
              ) : r.sender === me.id ? (
                <small>{t("pending")}</small>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => act({ op: "accept", id: r.id })}
                  >
                    {t("accept")}
                  </button>
                  <button
                    type="button"
                    onClick={() => act({ op: "decline", id: r.id })}
                  >
                    {t("decline")}
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      {current && (
        <section className="stack" key={current.id}>
          <By id={other(current)} />
          <div className="row actions">
            {!current.friends && (
              <button
                type="button"
                disabled={current.friend === me.id}
                onClick={() => act({ op: "friend", id: current.id })}
              >
                {t.label(
                  current.friend === me.id
                    ? "Pending"
                    : current.friend
                      ? "Accept friendship"
                      : "Add friend",
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                act({ op: "mute", id: current.id, muted: !current.muted })
              }
            >
              {t.label(current.muted ? "Unmute" : "Mute")}
            </button>
            <Block id={other(current)} />
            <ConfirmButton
              label={t("leave")}
              question={t("leaveConfirm")}
              onAccept={async () => act({ op: "leave", id: current.id })}
            />
          </div>
          <Entries
            list={items
              .filter((i) => i.kind === "dm" && i.root === current.id)
              .reverse()}
          />
          <Composer op="dm" id={current.id} />
        </section>
      )}
    </>
  );
}
