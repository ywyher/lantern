"use client";
import Link from "next/link";
import { useQueryState } from "nuqs";
import { By } from "@/components/avatar";
import { Block } from "@/components/block";
import { Composer } from "@/components/composer/composer";
import { ConfirmButton } from "@/components/confirm-button";
import { MessageLog } from "@/components/entries/message-log";
import { useEntries, useRooms } from "@/lib/hooks/use-community";
import { useApp } from "@/lib/providers/member-provider";
export default function MessagesPage() {
  const { t, me, act } = useApp();
  const rooms = useRooms(true);
  const [room, setRoom] = useQueryState("room", { history: "push" });
  const other = (r: (typeof rooms)[number]) =>
    r.sender === me.id ? r.recipient : r.sender;
  const current = rooms.find((r) => r.id === room && r.accepted);
  const pending = rooms.filter((r) => !r.accepted);
  const accepted = rooms.filter((r) => r.accepted);
  return (
    <>
      <h1>{t("messages")}</h1>
      {!rooms.length && <p className="muted">{t("noMessages")}</p>}
      {!rooms.length && (
        <Link className="chip" href="/match">
          {t("someoneLikeMe")}
        </Link>
      )}
      {current ? (
        <button
          className="chip self-start"
          type="button"
          onClick={() => setRoom(null)}
        >
          {t("allChats")}
        </button>
      ) : (
        <>
          {pending.length > 0 && (
            <h2>
              {t("yourRequests")} · {pending.length}
            </h2>
          )}
          {[
            ...pending.toSorted(
              (a, b) => Number(b.id === room) - Number(a.id === room),
            ),
            ...accepted,
          ].map((r) => (
            <div key={r.id}>
              {r === accepted[0] && pending.length > 0 && (
                <h2>{t("allChats")}</h2>
              )}
              <div
                className="between line"
                data-selected={room === r.id || undefined}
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
                        className="chip"
                        onClick={async () => {
                          if (await act({ op: "accept", id: r.id }))
                            setRoom(r.id);
                        }}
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
            </div>
          ))}
        </>
      )}
      {current && (
        <section className="stack" key={current.id}>
          <div className="between conversation-header">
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
          </div>
          <Conversation id={current.id} />
        </section>
      )}
    </>
  );
}

function Conversation({ id }: { id: string }) {
  const items = useEntries("dm", id);
  return (
    <>
      <MessageLog items={items} />
      <Composer op="dm" id={id} />
    </>
  );
}
