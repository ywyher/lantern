"use client";
import Link from "next/link";
import { useState } from "react";
import MatchCard from "@/app/(member)/(dashboard)/match/components/match-card";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/hooks/use-account";
import { useDirectory } from "@/lib/hooks/use-directory";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function MatchPage() {
  const { t } = useTranslation();
  const { profile } = useAccount();
  const { people, suggested } = useDirectory();
  const [isSearching, setIsSearching] = useState(false);
  const person = people.find((p) => p.id === suggested);
  return (
    <>
      <h1>{t("someoneLikeMe")}</h1>
      <p>{t("matchingIntro")}</p>
      {!profile?.matching ? (
        <Button asChild className="self-start">
          <Link href="/settings">{t("enableMatching")}</Link>
        </Button>
      ) : !isSearching ? (
        <Button
          type="button"
          className="self-start"
          onClick={() => setIsSearching(true)}
        >
          {t("findSomeone")}
        </Button>
      ) : person ? (
        <MatchCard person={person} profile={profile} />
      ) : (
        <p>{t("noMatch")}</p>
      )}
    </>
  );
}
