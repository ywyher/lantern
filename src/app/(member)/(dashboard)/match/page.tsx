"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { By } from "@/components/avatar";
import { defaults } from "@/lib/community";
import { useDirectory } from "@/lib/hooks/use-community";
import { match, publicProfile } from "@/lib/policy";
import { useApp } from "@/lib/providers/member-provider";
export default function MatchPage() {
  const router = useRouter();
  const { profile, t, act } = useApp();
  const { people, suggested } = useDirectory();
  const [find, search] = useState(false);
  const person = people.find((p) => p.id === suggested);
  const m = match(publicProfile(profile || defaults), person?.data || {});
  return (
    <>
      <h1>{t("someoneLikeMe")}</h1>
      <p>{t("matchingIntro")}</p>
      {!profile?.matching ? (
        <Link href="/settings" className="primary">
          {t("enableMatching")}
        </Link>
      ) : !find ? (
        <button type="button" className="primary" onClick={() => search(true)}>
          {t("findSomeone")}
        </button>
      ) : person ? (
        <section className="entry stack">
          <By id={person.id} />
          <p>
            {t("sharedTraits")}{" "}
            {[
              ...m.common.map((s) => t.label(s)),
              ...(m.type ? [`${t("type")} ${profile.type}`] : []),
              ...(m.stage ? [t.label(profile.stage)] : []),
            ].join(" · ")}
          </p>
          <button
            className="primary"
            type="button"
            onClick={async () => {
              if (await act({ op: "request", id: person.id }))
                router.push("/messages");
            }}
          >
            {t("sendRequest")}
          </button>
        </section>
      ) : (
        <p>{t("noMatch")}</p>
      )}
    </>
  );
}
