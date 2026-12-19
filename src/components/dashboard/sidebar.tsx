"use client";
import NavFooter from "@/components/dashboard/nav-footer";
import NavLink from "@/components/dashboard/nav-link";
import { useNav } from "@/lib/hooks/use-nav";

export default function Sidebar() {
  const { items, active, unread } = useNav();
  return (
    <nav className="sticky top-4 hidden max-h-[94vh] flex-col gap-1 self-start overflow-auto md:flex">
      {items.map((item) => (
        <NavLink
          key={item.section}
          item={item}
          isActive={active === item.section}
          unread={item.section === "notifications" ? unread : 0}
        />
      ))}
      <NavFooter />
    </nav>
  );
}
