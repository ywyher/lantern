"use client";
import { Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import NavFooter from "@/components/dashboard/nav-footer";
import { mobileSections } from "@/components/dashboard/nav-items";
import NavLink from "@/components/dashboard/nav-link";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useNav } from "@/lib/hooks/use-nav";
import { useTranslation } from "@/lib/hooks/use-translation";

const tabClassName =
  "relative flex flex-col items-center gap-1 text-xs font-semibold aria-[current]:text-primary";

export default function MobileNav() {
  const { t } = useTranslation();
  const { items, active, unread } = useNav();
  const [isOpen, setIsOpen] = useState(false);
  const tabs = items.filter((item) => mobileSections.includes(item.section));
  const rest = items.filter((item) => !mobileSections.includes(item.section));

  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 flex justify-evenly border-t bg-card pt-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] md:hidden">
      {tabs.map((item) => (
        <Link
          key={item.section}
          href={item.href}
          className={tabClassName}
          aria-current={active === item.section ? "page" : undefined}
        >
          <item.icon size={20} />
          {t.label(item.label)}
        </Link>
      ))}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger
          className={tabClassName}
          aria-current={
            rest.some((item) => item.section === active) ? "page" : undefined
          }
        >
          <Menu size={20} />
          {t("more")}
          {unread > 0 && (
            <Badge className="absolute -top-2 start-1/2 px-1.5 text-[10px]">
              {unread}
            </Badge>
          )}
        </SheetTrigger>
        <SheetContent
          side="bottom"
          className="max-h-[86svh] gap-1 overflow-auto rounded-t-2xl p-5"
          aria-describedby={undefined}
        >
          <SheetTitle className="px-3.5">{t("more")}</SheetTitle>
          {rest.map((item) => (
            <NavLink
              key={item.section}
              item={item}
              isActive={active === item.section}
              unread={item.section === "notifications" ? unread : 0}
              onNavigate={() => setIsOpen(false)}
            />
          ))}
          <NavFooter />
        </SheetContent>
      </Sheet>
    </nav>
  );
}
