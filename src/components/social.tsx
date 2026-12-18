import { useQueryState } from "nuqs";
import { useState } from "react";
import { defaults, slug, spaces } from "@/lib/community";
import { match, publicProfile } from "@/lib/policy";
import { Composer, Entries, Media } from "./content";
import { Avatar, By, useApp } from "./context";
export function Social() {
  const {
    people,
    profile,
    suggested,
    t,
    me,
    items,
    rooms,
    act,
    path,
    reports,
    notifications,
  } = useApp();
  const [room, setRoom] = useQueryState("room");
  const [find, search] = useState(false);
  const other = (r: (typeof rooms)[number]) =>
    r.sender === me.id ? r.recipient : r.sender;
  const current = rooms.find((r) => r.id === room && r.accepted);
  const block = (id: string) => (
    <button
      type="button"
      className="danger"
      onClick={() => {
        if (
          confirm(
            t(
              "Block this person and end contact?",
              "حظر هذا الشخص وإنهاء التواصل؟",
            ),
          )
        )
          act({ op: "block", id });
      }}
    >
      {t("Block")}
    </button>
  );
  if (path === "match") {
    const person = people.find((p) => p.id === suggested);
    const m = match(publicProfile(profile || defaults), person?.data || {});
    return (
      <>
        <h1>{t("Someone like me")}</h1>
        <p>
          {t(
            "Find a member through the interests and journey details you both choose to share. Chat starts when you both agree.",
            "تعرّف على شخص يشاركك اهتمامات أو تفاصيل اخترتما إظهارها. تبدأ المحادثة بعد موافقتكما.",
          )}
        </p>
        {!profile?.matching ? (
          <a href="/settings" className="primary">
            {t("Enable matching in Settings", "فعّل التعارف في الإعدادات")}
          </a>
        ) : !find ? (
          <button
            type="button"
            className="primary"
            onClick={() => search(true)}
          >
            {t("Find someone", "ابحث عن شخص")}
          </button>
        ) : person ? (
          <section className="entry stack">
            <By id={person.id} />
            <p>
              {t("You both share", "يجمعكما")}{" "}
              {[
                ...m.common.map((s) => t(s)),
                ...(m.type ? [`${t("type")} ${profile.type}`] : []),
                ...(m.stage ? [t(profile.stage)] : []),
              ].join(" · ")}
            </p>
            <button
              className="primary"
              type="button"
              onClick={async () => {
                if (await act({ op: "request", id: person.id }))
                  location.assign("/messages");
              }}
            >
              {t("Send connection request", "إرسال طلب تواصل")}
            </button>
          </section>
        ) : (
          <p>
            {t(
              "No match yet. Check which interests you’ve made visible or try again later.",
              "لا يوجد تطابق بعد. تحقق من ظهور اهتماماتك أو حاول لاحقًا.",
            )}
          </p>
        )}
      </>
    );
  }
  if (path === "messages")
    return (
      <>
        <h1>{t("Messages")}</h1>
        {!rooms.length && (
          <a className="chip" href="/match">
            {t("Someone like me")}
          </a>
        )}
        {rooms.map((r) => (
          <div className="between line" key={r.id}>
            <By id={other(r)} />
            <div className="row">
              {r.accepted ? (
                <button
                  className="chip"
                  aria-pressed={room === r.id}
                  type="button"
                  onClick={() => setRoom(r.id)}
                >
                  {r.friends ? `${t("Friends")} · ` : ""}
                  {t("Chat")}
                </button>
              ) : r.sender === me.id ? (
                <small>{t("Pending")}</small>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => act({ op: "accept", id: r.id })}
                  >
                    {t("Accept")}
                  </button>
                  <button
                    type="button"
                    onClick={() => act({ op: "decline", id: r.id })}
                  >
                    {t("Decline")}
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
                  {t(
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
                  act({ op: "mute", id: current.id, flag: !current.muted })
                }
              >
                {t(current.muted ? "Unmute" : "Mute")}
              </button>
              {block(other(current))}
              <button
                type="button"
                onClick={() => {
                  if (
                    confirm(
                      t(
                        "Leave this conversation permanently?",
                        "هل تريد مغادرة المحادثة نهائيًا؟",
                      ),
                    )
                  )
                    act({ op: "leave", id: current.id });
                }}
              >
                {t("Leave")}
              </button>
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
  if (path === "notifications")
    return (
      <>
        <h1>{t("Notifications")}</h1>
        <button
          type="button"
          className="chip"
          onClick={() => act({ op: "read" })}
        >
          {t("Mark all as read", "تحديد الكل كمقروء")}
        </button>
        {!notifications.length && (
          <p>{t("You’re all caught up.", "لا إشعارات جديدة.")}</p>
        )}
        {notifications.map((n) => (
          <a
            key={n.id}
            className="line"
            href={
              /comment|reply|reaction/i.test(n.kind) ? "/feed" : "/messages"
            }
          >
            {!n.seen && "● "}
            {t(n.kind)}
          </a>
        ))}
      </>
    );
  if (path === "admin")
    return (
      <>
        <h1>{t("Moderation")}</h1>
        {!reports.length && <p>{t("No reports", "لا بلاغات")}</p>}
        {reports.map((r) => (
          <section className="entry" key={r.id}>
            <strong>{r.body}</strong>
            <p>{r.content}</p>
            {r.source && <Media source={r.source} />}
            <div className="row">
              {r.action
                ? t(r.action)
                : (["dismiss", "moderate", "suspend"] as const).map((op) => (
                    <button
                      type="button"
                      key={op}
                      onClick={() => {
                        if (confirm(`${t(op)}?`)) act({ op, id: r.id });
                      }}
                    >
                      {t(op)}
                    </button>
                  ))}
            </div>
          </section>
        ))}
      </>
    );
  const p = people.find((p) =>
    path === "profile"
      ? p.id === me.id
      : p.name === decodeURIComponent(path.slice(5)),
  );
  if (!p) return <p>{t("Profile unavailable", "الملف غير متاح")}</p>;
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
            <strong>{t(k)} · </strong>
            {[d[k]]
              .flat()
              .map((v) => t(v || ""))
              .join(" · ")}
          </p>
        ) : null,
      )}
      <div className="row">
        {p.spaces.map((s) => (
          <a className="chip" key={s} href={`/spaces/${s}`}>
            {t(spaces.find((v) => slug(v) === s) || s)}
          </a>
        ))}
      </div>
      {p.id === me.id ? (
        <a className="chip" href="/settings">
          {t("Settings")}
        </a>
      ) : (
        block(p.id)
      )}
      <h2>{t("Shared")}</h2>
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
