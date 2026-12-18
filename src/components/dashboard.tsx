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
  X,
} from "lucide-react";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useApp } from "@/lib/providers/member-provider";

function PendingLink() {
  const { pending } = useLinkStatus();
  return pending ? <span className="nav-pending" aria-hidden="true" /> : null;
}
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
  ["admin", "Admin", Shield],
] as const;
export function Dashboard({ children }: { children: React.ReactNode }) {
  const { me, notifications, t } = useApp();
  const pathname = usePathname();
  const section = pathname.split("/")[1];
  const active = section === "posts" ? "feed" : section;
  const [menu, toggle] = useState(false);
  const unread = notifications.filter((n) => !n.seen).length;
  const links = nav
    .filter(([url]) => url !== "admin" || me.role === "admin")
    .map(([url, label, Icon]) => (
      <Link
        key={url}
        onNavigate={() => toggle(false)}
        href={url === "admin" ? "/admin/moderation" : `/${url}`}
        aria-current={active === url ? "page" : undefined}
      >
        <Icon size={19} />
        {t.label(label)}
        <PendingLink />
        {url === "notifications" && unread > 0 && <b>{unread}</b>}
      </Link>
    ));
  const primary = links.filter((link) =>
    ["feed", "spaces", "messages"].includes(String(link.key)),
  );
  const extras = (
    <>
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
        <Link onNavigate={() => toggle(false)} href="/support">
          {t("support")}
        </Link>
        <Link onNavigate={() => toggle(false)} href="/rules">
          {t("rules")}
        </Link>
      </div>
    </>
  );
  return (
    <div className="layout">
      <nav className="side">
        {links}
        {extras}
      </nav>
      <Suspense
        fallback={<main className="column skeleton" aria-busy="true" />}
      >
        <main key={pathname} className="stack column">
          {children}
        </main>
      </Suspense>
      <nav className="bottom">
        {primary}
        <Sheet open={menu} onOpenChange={toggle}>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-current={
                !primary.some((link) => link.key === active)
                  ? "page"
                  : undefined
              }
            >
              <Menu size={20} />
              {t("more")}
              {unread > 0 && <b>{unread}</b>}
            </button>
          </SheetTrigger>
          <SheetContent
            side="bottom"
            className="mobile-nav"
            showCloseButton={false}
            aria-describedby={undefined}
          >
            <div className="between">
              <SheetTitle>{t("more")}</SheetTitle>
              <SheetClose asChild>
                <button type="button" aria-label={t("close")}>
                  <X size={20} />
                </button>
              </SheetClose>
            </div>
            <nav className="side">
              {links.filter((link) => !primary.includes(link))}
              {extras}
            </nav>
          </SheetContent>
        </Sheet>
      </nav>
    </div>
  );
}
