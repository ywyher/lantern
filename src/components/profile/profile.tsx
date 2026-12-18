"use client";
import { Avatar } from "@/components/avatar";
import { Block } from "@/components/block";
import { Entries } from "@/components/entries/entries";
import { slug, spaces } from "@/lib/community";
import { useDirectory, useEntries } from "@/lib/hooks/use-community";
import { useApp } from "@/lib/providers/member-provider";
export function Profile({ username }: { username?: string }) {
  const { t, me } = useApp();
  const { people } = useDirectory();
  const p = people.find((person) =>
    username ? person.name === username : person.id === me.id,
  );
  const items = useEntries("profile", p?.id);
  if (!p) return <p>{t("profileUnavailable")}</p>;
  const d = p.data;
  return (
    <>
      <div className="row">
        <Avatar n={d.avatar} />
        <h1>{p.name}</h1>
      </div>
      <p dir="auto">{d.bio}</p>
      {(["role", "type", "stage", "interests", "intents"] as const).map((k) =>
        d[k]?.length ? (
          <p key={k}>
            <strong>{t.label(k)} · </strong>
            {[d[k]]
              .flat()
              .map((v) => t.label(v || ""))
              .join(" · ")}
          </p>
        ) : null,
      )}
      <div className="row">
        {p.spaces.map((s) => (
          <a className="chip" key={s} href={`/spaces/${s}`}>
            {t.label(spaces.find((v) => slug(v) === s) || s)}
          </a>
        ))}
      </div>
      {p.id === me.id ? (
        <a className="chip" href="/settings">
          {t("settings")}
        </a>
      ) : (
        <Block id={p.id} />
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
