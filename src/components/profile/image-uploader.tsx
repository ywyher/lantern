"use client";
import { Camera } from "lucide-react";
import dynamic from "next/dynamic";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { IMAGE_ACCEPT } from "@/lib/constants/image";
import { useProfileFiles } from "@/lib/hooks/use-profile-files";
import { useTranslation } from "@/lib/hooks/use-translation";
import type { ProfileField } from "@/lib/schemas";

const Cropper = dynamic(() => import("@/components/profile/cropper"), {
  ssr: false,
});

/** Wraps the current picture in a button that picks, crops and replaces it. */
export default function ImageUploader({
  field,
  children,
}: {
  field: ProfileField;
  children: React.ReactNode;
}) {
  const { t, dir } = useTranslation();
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
        accept={IMAGE_ACCEPT}
        onChange={handleFileChange}
      />
      <button
        className="group relative block w-full"
        type="button"
        aria-label={title}
        disabled={isUploading}
        onClick={triggerFileInput}
      >
        {children}
        <span className="absolute end-1 bottom-1 flex items-center gap-1.5 rounded-full border bg-card p-2 text-sm group-hover:text-primary">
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
          dir={dir}
          showCloseButton={false}
          className="max-h-[92svh] overflow-auto"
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
