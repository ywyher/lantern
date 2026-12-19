"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function LettersNav() {
  const { t } = useTranslation();
  const pathname = usePathname();
  const links = [
    { href: "/letters", label: t("myLetters") },
    { href: "/letters/public", label: t("sharedLetters") },
  ];
  return (
    <>
      <h1>{t("lettersTitle")}</h1>
      <nav aria-label={t("lettersTitle")} className="flex flex-wrap gap-2">
        {links.map(({ href, label }) => (
          <Button
            key={href}
            asChild
            size="sm"
            className="rounded-full"
            variant={pathname === href ? "secondary" : "ghost"}
          >
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
            >
              {label}
            </Link>
          </Button>
        ))}
      </nav>
    </>
  );
}
