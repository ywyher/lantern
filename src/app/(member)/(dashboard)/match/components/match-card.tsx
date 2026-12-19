"use client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import UserLink from "@/components/user/user-link";
import { requestConversation } from "@/lib/actions/members";
import type { Profile } from "@/lib/community";
import { useAction } from "@/lib/hooks/use-action";
import { useTranslation } from "@/lib/hooks/use-translation";
import { match, publicProfile } from "@/lib/policy";
import { memberQueries } from "@/lib/queries/members";
import { messageQueries } from "@/lib/queries/messages";
import type { Person } from "@/types/community";

export default function MatchCard({
  person,
  profile,
}: {
  person: Person;
  profile: Profile;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const request = useAction(requestConversation, {
    refresh: [messageQueries._def, memberQueries._def],
  });
  const shared = match(publicProfile(profile), person.data);
  const traits = [
    ...shared.common.map((interest) => t.label(interest)),
    ...(shared.type ? [`${t("type")} ${profile.type}`] : []),
    ...(shared.stage ? [t.label(profile.stage)] : []),
  ];
  return (
    <section className="flex flex-col items-start gap-4 rounded-2xl border bg-card p-5">
      <UserLink id={person.id} />
      <p>
        {t("sharedTraits")} {traits.join(" · ")}
      </p>
      <Button
        type="button"
        disabled={request.isPending}
        onClick={async () => {
          if (await request.run({ id: person.id })) router.push("/messages");
        }}
      >
        {t("sendRequest")}
      </Button>
    </section>
  );
}
