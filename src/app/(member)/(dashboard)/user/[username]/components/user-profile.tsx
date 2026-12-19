"use client";
import ContactUser from "@/components/profile/contact-user";
import ProfileDetails from "@/components/profile/profile-details";
import ProfileEntries from "@/components/profile/profile-entries";
import ProfileImages from "@/components/profile/profile-images";
import { useDirectory } from "@/lib/hooks/use-directory";
import { useTranslation } from "@/lib/hooks/use-translation";
import { useViewerId } from "@/lib/hooks/use-viewer-id";

export default function UserProfile({ username }: { username: string }) {
  const { t } = useTranslation();
  const viewerId = useViewerId();
  const person = useDirectory().people.find((p) => p.name === username);
  if (!person) return <p>{t("profileUnavailable")}</p>;
  return (
    <>
      <ProfileImages person={person} />
      <h1>{person.name}</h1>
      <ProfileDetails person={person} />
      {person.id !== viewerId && <ContactUser person={person} />}
      <ProfileEntries userId={person.id} />
    </>
  );
}
