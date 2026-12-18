"use client";
import { useQuery } from "@tanstack/react-query";
import ky from "ky";
import {
  Bell,
  BookOpen,
  Footprints,
  Gamepad2,
  HeartHandshake,
  House,
  LayoutGrid,
  LogOut,
  Mail,
  Menu,
  MessagesSquare,
  Music,
  Palette,
  Settings,
  Shield,
  Sprout,
  Sunrise,
  UserRound,
  UsersRound,
  Utensils,
} from "lucide-react";
import { useQueryState } from "nuqs";
import { useState } from "react";
import { toast } from "sonner";
import { type Command, slug, spaces } from "@/lib/community";
import { translate } from "@/lib/locale";
import { rank } from "@/lib/policy";
import { communityQueries } from "@/lib/queries/community";
import { Brand, Tools } from "./brand";
import { Composer, Entries } from "./content";
import { Context, useApp } from "./context";
import { Follow, Preferences } from "./preferences";
import { Social } from "./social";

const nav = [
  ["feed", "Feed", House],
  ["spaces", "Spaces", LayoutGrid],
  ["wins", "Small wins", Sprout],
  ["letters", "Letters", Mail],
  ["match", "Someone like me", UsersRound],
  ["messages", "Messages", MessagesSquare],
  ["notifications", "Notifications", Bell],
  ["profile", "Profile", UserRound],
  ["settings", "Settings", Settings],
  ["admin", "Moderation", Shield],
] as const;
const icons = [
  Utensils,
  Music,
  Gamepad2,
  BookOpen,
  Footprints,
  Palette,
  Sunrise,
  HeartHandshake,
];
export function Community({ ar, path }: { ar: boolean; path: string }) {
  const t = translate(ar),
    space = path.split("/")[1] || "";
  const [count, more] = useState(30),
    [menu, toggle] = useState(false);
  const q = useQuery({
    ...communityQueries.page(space, count),
    refetchInterval:
      path === "messages" || path.startsWith("spaces/") ? 3000 : 12000,
    retry: false,
  });
  const d = q.data;
  if (q.isError)
    return (
      <main className="narrow">
        <p>{t("Couldn’t load your page.", "تعذّر تحميل الصفحة.")}</p>
        <a href="/login">{t("Try again", "حاول مجددًا")}</a>
      </main>
    );
  if (!d)
    return (
      <main className="narrow" aria-busy="true">
        <Brand ar={ar} />
        <div className="skeleton" />
        <div className="skeleton" />
      </main>
    );
  const act = async (c: Command) => {
    try {
      await ky.post("/api/community", { json: c });
      if (c.op !== "erase") await q.refetch();
      return true;
    } catch {
      toast.error(
        t(
          "Couldn’t save. Check your entry or try again later.",
          "تعذر الحفظ. تحقّق من البيانات وحاول لاحقًا.",
        ),
      );
      return false;
    }
  };
  const unread = d.notifications.filter((n) => !n.seen).length;
  const links = nav
    .filter(([url]) => url !== "admin" || d.me.role === "admin")
    .map(([url, label, Icon]) => (
      <a
        key={url}
        href={`/${url}`}
        aria-current={path.split("/")[0] === url ? "page" : undefined}
      >
        <Icon size={19} />
        {t(label)}
        {url === "notifications" && unread > 0 && <b>{unread}</b>}
      </a>
    ));
  const setup = path === "onboarding" || !d.profile;
  return (
    <Context.Provider value={{ ...d, t, act, ar, path }}>
      <div className="shell">
        <header className="between">
          <Brand ar={ar} />
          <Tools ar={ar} />
        </header>
        {setup ? (
          <main className="narrow">
            <Preferences setup />
          </main>
        ) : (
          <div className="layout">
            <nav className={menu ? "side expanded" : "side"}>
              {links}
              <button
                type="button"
                onClick={async () => {
                  await ky.post("/api/auth/sign-out", { json: {} });
                  location.replace("/");
                }}
              >
                <LogOut size={19} />
                {t("Log out")}
              </button>
              <div className="row muted">
                <a href="/support">{t("Support")}</a>
                <a href="/rules">{t("Rules")}</a>
              </div>
            </nav>
            <main className="stack column">
              <Page count={count} more={() => more(count + 30)} />
            </main>
            <nav className="bottom">
              {links[0]}
              {links[1]}
              {links[5]}
              <button
                type="button"
                aria-expanded={menu}
                onClick={() => toggle(!menu)}
              >
                <Menu size={20} />
                {t("More", "المزيد")}
                {unread > 0 && " •"}
              </button>
            </nav>
          </div>
        )}
      </div>
    </Context.Provider>
  );
}
function Page({ count, more }: { count: number; more: () => void }) {
  const { t, path, items, me, rooms, profile, spaces: followed } = useApp();
  const [tab, setTab] = useQueryState("tab", { defaultValue: "" });
  const space = path.split("/")[1],
    title = spaces.find((s) => slug(s) === space);
  const tabs = (a: string, b: string) => (
    <div className="tabs row">
      {[a, b].map((s, i) => (
        <button
          type="button"
          key={s}
          aria-pressed={i === Number(tab === b)}
          onClick={() => setTab(i ? b : "")}
        >
          {t(s)}
        </button>
      ))}
    </div>
  );
  if (path === "spaces")
    return (
      <>
        <h1>{t("Spaces")}</h1>
        <p>
          {t(
            "Follow a space to see more of it in your feed.",
            "تابع مساحة لترى المزيد من منشوراتها.",
          )}
        </p>
        {spaces.map((s, i) => {
          const Icon = icons[i];
          return (
            <div key={s} className="between line">
              <a href={`/spaces/${slug(s)}`}>
                <Icon />
                {t(s)}
              </a>
              <Follow space={slug(s)} />
            </div>
          );
        })}
      </>
    );
  if (path.startsWith("spaces/") && title) {
    const chat = items.filter((i) => i.kind === "chat" && i.space === space);
    return (
      <>
        <div className="between">
          <h1>{t(title)}</h1>
          <Follow space={space} />
        </div>
        {tabs("Posts", "Chat")}
        {tab === "Chat" ? (
          <>
            {chat.length >= count && (
              <button type="button" onClick={more}>
                {t("Older messages", "رسائل أقدم")}
              </button>
            )}
            <Entries list={chat.reverse()} />
            <Composer op="chat" space={space} />
          </>
        ) : (
          <>
            <Composer op="post" space={space} />
            <Entries
              list={items.filter((i) => i.kind === "post" && i.space === space)}
            />
          </>
        )}
      </>
    );
  }
  if (path === "feed") {
    const friends = rooms
      .filter((r) => r.friends)
      .map((r) => (r.sender === me.id ? r.recipient : r.sender));
    const posts = items
      .filter((i) => i.kind === "post")
      .map((i) => {
        const follow = followed.includes(i.space || ""),
          friend = friends.includes(i.uid || "");
        return {
          i,
          include: tab !== "Following" || follow || friend || i.uid === me.id,
          score: rank(
            Date.parse(i.created),
            follow,
            friend,
            profile?.intents || [],
            i.body,
            items.filter((r) => r.root === i.id).length,
          ),
        };
      })
      .filter((e) => e.include)
      .sort((a, b) => b.score - a.score)
      .map((e) => e.i);
    const wins = items.filter(
      (i) =>
        i.kind === "win" &&
        i.shared &&
        (tab !== "Following" ||
          friends.includes(i.uid || "") ||
          i.uid === me.id),
    );
    return (
      <>
        <div className="between">
          <h1>{t("Feed")}</h1>
          {tabs("Everyone", "Following")}
        </div>
        <Composer op="post" />
        <Entries list={posts.slice(0, 2)} />
        {wins.length > 0 && (
          <section className="wins stack">
            <h2>{t("Small wins")}</h2>
            <Entries list={wins} />
          </section>
        )}
        {posts.length > 2 && <Entries list={posts.slice(2)} />}
      </>
    );
  }
  if (path === "wins")
    return (
      <>
        <h1>{t("Small wins")}</h1>
        <p>
          {t(
            "A quiet record of what matters to you. Private unless you share it.",
            "سجل هادئ لما يهمك. خاص ما لم تشاركه.",
          )}
        </p>
        <Composer op="win" />
        <Entries
          list={items.filter((i) => i.kind === "win" && i.uid === me.id)}
        />
      </>
    );
  if (path.startsWith("letters")) {
    const shared = path === "letters/public";
    return (
      <>
        <h1>{t("Letters I couldn’t send", "رسائل لم أستطع إرسالها")}</h1>
        <div className="tabs row">
          <a aria-current={!shared} href="/letters">
            {t("My letters")}
          </a>
          <a aria-current={shared} href="/letters/public">
            {t("Shared letters")}
          </a>
        </div>
        {!shared && <Composer op="letter" />}
        <Entries
          list={items.filter(
            (i) => i.kind === "letter" && (shared ? i.shared : i.uid === me.id),
          )}
        />
      </>
    );
  }
  if (path === "settings") return <Preferences />;
  return <Social />;
}
