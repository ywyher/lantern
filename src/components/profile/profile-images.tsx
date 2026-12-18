"use client";
import { Camera } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Avatar } from "@/components/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ProfileField } from "@/lib/commands";
import { useDirectory } from "@/lib/hooks/use-community";
import { useProfileFiles } from "@/lib/hooks/use-profile-files";
import { useApp } from "@/lib/providers/member-provider";
import { mediaUrl } from "@/lib/utils/media";
import type { Person } from "@/types/community";

const Cropper = dynamic(() => import("./cropper"), { ssr: false });
function EditableImage({
  field,
  children,
}: {
  field: ProfileField;
  children: React.ReactNode;
}) {
  const { ar, t } = useApp();
  const {
    fileInputRef,
    previewUrl,
    isUploading,
    handleFileChange,
    handleImage,
    handleDialogClose,
    triggerFileInput,
  } = useProfileFiles(field);
  const title = field === "image" ? t("uploadPhoto") : t("uploadBanner");
  return (
    <>
      <input
        hidden
        type="file"
        aria-label={title}
        ref={fileInputRef}
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
      />
      <button
        className="editable-image"
        type="button"
        aria-label={title}
        disabled={isUploading}
        onClick={triggerFileInput}
      >
        {children}
        <span className="camera">
          <Camera size={17} />
          {field === "banner" && title}
        </span>
      </button>
      <Dialog
        open={!!previewUrl}
        onOpenChange={(open) => {
          if (!open) handleDialogClose();
        }}
      >
        <DialogContent
          dir={ar ? "rtl" : "ltr"}
          showCloseButton={false}
          className="crop-dialog"
        >
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{t("photoPrivacy")}</DialogDescription>
          {isUploading ? (
            <p role="status">{t("uploading")}</p>
          ) : (
            previewUrl && (
              <Cropper
                image={previewUrl}
                cropType={field === "banner" ? "banner" : "profile"}
                onCrop={handleImage}
                onCancel={handleDialogClose}
              />
            )
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
export function ProfileImages({
  person,
  editable,
}: {
  person: Person;
  editable: boolean;
}) {
  const { t, act } = useApp();
  const cover = person.banner ? (
    <Image
      alt=""
      width={1200}
      height={400}
      unoptimized
      src={mediaUrl(person.banner)}
    />
  ) : (
    <span className="cover-paper" />
  );
  const photo = <Avatar n={person.data.avatar} image={person.image} />;
  function remove(field: ProfileField) {
    if (confirm(t("deleteConfirm")))
      act({ op: "profileMedia", field, key: null });
  }
  return (
    <section className="profile-images">
      {(person.banner || editable) && (
        <div className="profile-cover">
          {editable ? (
            <EditableImage field="banner">{cover}</EditableImage>
          ) : (
            cover
          )}
        </div>
      )}
      <div className="profile-photo">
        {editable ? (
          <EditableImage field="image">{photo}</EditableImage>
        ) : (
          photo
        )}
      </div>
      {editable && (
        <div className="row actions">
          {person.image && (
            <button type="button" onClick={() => remove("image")}>
              {t("removePhoto")}
            </button>
          )}
          {person.banner && (
            <button type="button" onClick={() => remove("banner")}>
              {t("removeBanner")}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
export function MyImages() {
  const { me } = useApp();
  const person = useDirectory().people.find((p) => p.id === me.id);
  return person ? <ProfileImages person={person} editable /> : null;
}
