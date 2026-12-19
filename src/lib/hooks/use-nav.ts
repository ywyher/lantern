import { usePathname } from "next/navigation";
import { navItems } from "@/components/dashboard/nav-items";
import { useAccount } from "@/lib/hooks/use-account";

export function useNav() {
  const { me, notifications } = useAccount();
  const section = usePathname().split("/")[1];
  return {
    items: navItems.filter(
      (item) => item.section !== "admin" || me.role === "admin",
    ),
    active: section === "posts" ? "feed" : section,
    unread: notifications.filter((notice) => !notice.seen).length,
  };
}
