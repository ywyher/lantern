"use client";
import Link from "next/link";
import { useState } from "react";
import { Block } from "@/components/block";
import { Entries } from "@/components/entries/entries";
import { slug, spaces } from "@/lib/community";
import { useDirectory, useEntries, useRooms } from "@/lib/hooks/use-community";
import { useApp } from "@/lib/providers/member-provider";
import { ProfileImages } from "./profile-images";
export function Profile({ username }: { username?: string }) {
  const { t, me, act } = useApp();
  const [busy, setBusy] = useState(false);
  const rooms = useRooms();
  const { people } = useDirectory();
  const p = people.find((person) =>
    username ? person.name === username : person.id === me.id,
  );
  const items = useEntries("profile", p?.id);
  if (!p) return <p>{t("profileUnavailable")}</p>;
  const room = rooms.find((r) => r.sender === p.id || r.recipient === p.id);
  const d = p.data;
  return (
    <>
      <ProfileImages person={p} editable={p.id === me.id} />
      <h1>{p.name}</h1>
      {d.bio && <p dir="auto">{d.bio}</p>}
      {(
        ["role", "type", "course", "stage", "interests", "intents"] as const
      ).map((k) =>
        d[k]?.length ? (
          <p key={k}>
            <strong>{t.label(k)} · </strong>
            {k === "interests"
              ? d.interests?.map((interest, index) => {
                  const space = spaces.find((s) => slug(s) === slug(interest));
                  return (
                    <span key={interest}>
                      {index > 0 && " · "}
                      {space ? (
                        <Link
                          className="interest-link"
                          href={`/spaces/${slug(space)}`}
                        >
                          {t.label(space)}
                        </Link>
                      ) : (
                        <bdi>{interest}</bdi>
                      )}
                    </span>
                  );
                })
              : [d[k]]
                  .flat()
                  .map((v) => t.label(v || ""))
                  .join(" · ")}
          </p>
        ) : null,
      )}
      <div className="row">
        {p.spaces.map((s) => (
          <Link className="chip" key={s} href={`/spaces/${s}`}>
            {t.label(spaces.find((v) => slug(v) === s) || s)}
          </Link>
        ))}
      </div>
      {p.id === me.id ? (
        <Link className="chip" href="/settings">
          {t("settings")}
        </Link>
      ) : (
        <div className="row">
          {room ? (
            <Link className="chip" href={`/messages?room=${room.id}`}>
              {room.accepted
                ? t("chat")
                : room.sender === me.id
                  ? t("pending")
                  : t("messageRequest")}
            </Link>
          ) : (
            p.canRequest && (
              <button
                type="button"
                className="primary"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  await act({ op: "request", id: p.id, fromProfile: true });
                  setBusy(false);
                }}
              >
                {t("sendMessageRequest")}
              </button>
            )
          )}
          <Block id={p.id} />
        </div>
      )}
      <h2>{t("shared")}</h2>
      <Entries
        list={items.filter(
          (i) =>
            i.uid === p.id &&
            i.shared &&
            !i.anon &&
            ["letter", "win"].includes(i.kind),
        )}
      />
    </>
  );
}
