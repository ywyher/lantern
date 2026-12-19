"use client";
import Link from "next/link";
import FollowSpace from "@/components/follow-space";
import { Button } from "@/components/ui/button";
import { type Profile, roles, slug, spaces, stages } from "@/lib/community";
import type { Preferences } from "@/lib/hooks/use-preferences";
import { useTranslation } from "@/lib/hooks/use-translation";

/** The space for a member's situation, if there is one. */
function situationSpaces({ role, stage }: Profile): string[] {
  if (role === roles[0] && stage === stages[0]) return ["Newly Diagnosed"];
  if (role === roles[1] || role === roles[2]) return ["Family & Caregivers"];
  return [];
}

export default function WelcomeStep({
  preferences: { profile, interests },
}: {
  preferences: Preferences;
}) {
  const { t } = useTranslation();
  const suggestions = [
    ...new Set([
      ...situationSpaces(profile),
      ...interests.filter((interest) => spaces.includes(interest)),
      ...spaces,
    ]),
  ].slice(0, 3);
  return (
    <>
      <h2>{t("welcome")}</h2>
      <p>{t("followedInterests")}</p>
      {suggestions.map((space) => (
        <div className="flex items-center justify-between gap-3" key={space}>
          {t.label(space)}
          <FollowSpace space={slug(space)} />
        </div>
      ))}
      <Button asChild>
        <Link href="/feed">{t("finish")}</Link>
      </Button>
    </>
  );
}
