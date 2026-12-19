"use client";
import Link from "next/link";
import EditProfileImages from "@/components/profile/edit-profile-images";
import ProfileDetails from "@/components/profile/profile-details";
import ProfileEntries from "@/components/profile/profile-entries";
import { Button } from "@/components/ui/button";
import { useDirectory } from "@/lib/hooks/use-directory";
import { useTranslation } from "@/lib/hooks/use-translation";
import { useViewerId } from "@/lib/hooks/use-viewer-id";

export default function ProfilePage() {
  const { t } = useTranslation();
  const viewerId = useViewerId();
  const person = useDirectory().people.find((p) => p.id === viewerId);
  if (!person) return <p>{t("profileUnavailable")}</p>;
  return (
    <>
      <EditProfileImages />
      <h1>{person.name}</h1>
      <ProfileDetails person={person} />
      <Button asChild variant="outline" className="self-start">
        <Link href="/settings">{t("settings")}</Link>
      </Button>
      <ProfileEntries userId={person.id} />
    </>
  );
}
