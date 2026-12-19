import {
  Bell,
  House,
  LayoutGrid,
  Mail,
  MessagesSquare,
  Settings,
  Shield,
  Sprout,
  UserRound,
  UsersRound,
} from "lucide-react";

export const navItems = [
  { section: "feed", href: "/feed", label: "Feed", icon: House },
  { section: "spaces", href: "/spaces", label: "Spaces", icon: LayoutGrid },
  { section: "wins", href: "/wins", label: "Small wins", icon: Sprout },
  { section: "letters", href: "/letters", label: "Letters", icon: Mail },
  {
    section: "match",
    href: "/match",
    label: "Someone like me",
    icon: UsersRound,
  },
  {
    section: "messages",
    href: "/messages",
    label: "Messages",
    icon: MessagesSquare,
  },
  {
    section: "notifications",
    href: "/notifications",
    label: "Notifications",
    icon: Bell,
  },
  { section: "profile", href: "/profile", label: "Profile", icon: UserRound },
  { section: "settings", href: "/settings", label: "Settings", icon: Settings },
  {
    section: "admin",
    href: "/admin/moderation",
    label: "Admin",
    icon: Shield,
  },
] as const;

export type NavItem = (typeof navItems)[number];
/** Always visible on phones. The rest open from the menu. */
export const mobileSections = ["feed", "spaces", "messages"];
