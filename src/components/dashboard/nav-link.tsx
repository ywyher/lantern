"use client";
import Link, { useLinkStatus } from "next/link";
import type { NavItem } from "@/components/dashboard/nav-items";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/lib/hooks/use-translation";

type NavLinkProps = {
  item: NavItem;
  isActive: boolean;
  unread?: number;
  onNavigate?: () => void;
};

export default function NavLink({
  item,
  isActive,
  unread = 0,
  onNavigate,
}: NavLinkProps) {
  const { t } = useTranslation();
  return (
    <Link
      href={item.href}
      onNavigate={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className="relative flex items-center gap-3 rounded-lg px-3.5 py-2.5 font-semibold hover:bg-secondary hover:text-secondary-foreground aria-[current]:bg-secondary aria-[current]:text-secondary-foreground"
    >
      <item.icon size={19} />
      {t.label(item.label)}
      {unread > 0 && <Badge>{unread}</Badge>}
      <PendingBar />
    </Link>
  );
}

function PendingBar() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <span
      aria-hidden="true"
      className="absolute inset-x-3 bottom-0 h-0.5 animate-pulse rounded-full bg-primary"
    />
  );
}
