"use client";
import ky from "ky";
import {
  Bell,
  House,
  LayoutGrid,
  LogOut,
  Mail,
  Menu,
  MessagesSquare,
  Settings,
  Shield,
  Sprout,
  UserRound,
  UsersRound,
} from "lucide-react";
import { useSelectedLayoutSegment } from "next/navigation";

import { Suspense, useState } from "react";
import { useApp } from "@/lib/providers/member-provider";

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
export function Dashboard({ children }: { children: React.ReactNode }) {
  const { me, notifications, t } = useApp();
  const active = useSelectedLayoutSegment();
  const [menu, toggle] = useState(false);
  const unread = notifications.filter((n) => !n.seen).length;
  const links = nav
    .filter(([url]) => url !== "admin" || me.role === "admin")
    .map(([url, label, Icon]) => (
      <a
        key={url}
        href={`/${url}`}
        aria-current={active === url ? "page" : undefined}
      >
        <Icon size={19} />
        {t.label(label)}
        {url === "notifications" && unread > 0 && <b>{unread}</b>}
      </a>
    ));
  return (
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
          {t("logOut")}
        </button>
        <div className="row muted">
          <a href="/support">{t("support")}</a>
          <a href="/rules">{t("rules")}</a>
        </div>
      </nav>
      <main className="stack column">
        <Suspense fallback={<div className="skeleton" aria-busy="true" />}>
          {children}
        </Suspense>
      </main>
      <nav className="bottom">
        {links.filter((link) =>
          ["feed", "spaces", "messages"].includes(String(link.key)),
        )}
        <button
          type="button"
          aria-expanded={menu}
          onClick={() => toggle(!menu)}
        >
          <Menu size={20} />
          {t("more")}
          {unread > 0 && " •"}
        </button>
      </nav>
    </div>
  );
}
