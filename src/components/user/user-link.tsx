"use client";
import Link from "next/link";
import Pfp from "@/components/user/pfp";
import { useDirectory } from "@/lib/hooks/use-directory";
import { useTranslation } from "@/lib/hooks/use-translation";

/** Without an ID, or for someone the viewer cannot see, shows "Anonymous". */
export default function UserLink({
  id,
  pfpClassName,
}: {
  id: string | null;
  pfpClassName?: string;
}) {
  const { t } = useTranslation();
  const { people } = useDirectory();
  const person = people.find((p) => p.id === id);
  if (!person) return <strong>{t("anonymous")}</strong>;
  return (
    <Link
      prefetch={false}
      href={`/user/${encodeURIComponent(person.name)}`}
      className="inline-flex items-center gap-2 font-semibold hover:text-primary"
    >
      <Pfp
        avatar={person.data.avatar}
        image={person.image}
        className={pfpClassName}
      />
      <bdi>{person.name}</bdi>
    </Link>
  );
}
