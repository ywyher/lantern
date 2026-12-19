"use client";
import ConfirmButton from "@/components/confirm-button";
import ImageUploader from "@/components/profile/image-uploader";
import {
  ProfileBanner,
  ProfilePhoto,
} from "@/components/profile/profile-images";
import { setProfileMedia } from "@/lib/actions/account";
import { useAction } from "@/lib/hooks/use-action";
import { useDirectory } from "@/lib/hooks/use-directory";
import { useTranslation } from "@/lib/hooks/use-translation";
import { useViewerId } from "@/lib/hooks/use-viewer-id";
import { memberQueries } from "@/lib/queries/members";

export default function EditProfileImages() {
  const { t } = useTranslation();
  const viewerId = useViewerId();
  const { people } = useDirectory();
  const media = useAction(setProfileMedia, { refresh: [memberQueries._def] });
  const person = people.find((p) => p.id === viewerId);
  if (!person) return null;
  return (
    <section>
      <ImageUploader field="banner">
        <ProfileBanner banner={person.banner} />
      </ImageUploader>
      <div className="relative ms-4 -mt-10 w-fit">
        <ImageUploader field="image">
          <ProfilePhoto person={person} />
        </ImageUploader>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {person.image && (
          <ConfirmButton
            label={t("removePhoto")}
            question={t("deleteConfirm")}
            onConfirm={() => media.run({ field: "image", key: null })}
          />
        )}
        {person.banner && (
          <ConfirmButton
            label={t("removeBanner")}
            question={t("deleteConfirm")}
            onConfirm={() => media.run({ field: "banner", key: null })}
          />
        )}
      </div>
    </section>
  );
}
