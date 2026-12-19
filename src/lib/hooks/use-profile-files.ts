import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { setProfileMedia } from "@/lib/actions/account";
import { IMAGE_TYPES, MAX_IMAGE_SIZE } from "@/lib/constants/image";
import { useAction } from "@/lib/hooks/use-action";
import { useTranslation } from "@/lib/hooks/use-translation";
import { memberQueries } from "@/lib/queries/members";
import type { ProfileField } from "@/lib/schemas";
import { useFileUpload } from "./use-file-upload";

export function useProfileFiles(field: ProfileField) {
  const { t } = useTranslation();
  const media = useAction(setProfileMedia, { refresh: [memberQueries._def] });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const { handleUpload } = useFileUpload();
  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );
  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_SIZE) {
      toast.error(t("invalidImage"));
      return;
    }
    setPreviewUrl(URL.createObjectURL(file));
  }
  async function handleImage(file: File | null) {
    if (!file) {
      toast.error(t("invalidImage"));
      return;
    }
    setIsUploading(true);
    try {
      const { name } = await handleUpload({ file });
      if (!name) {
        toast.error(t("invalidImage"));
        return;
      }
      if (await media.run({ field, key: name })) {
        setPreviewUrl("");
        toast.success(t("saved"));
      }
    } finally {
      setIsUploading(false);
    }
  }
  return {
    fileInputRef,
    previewUrl,
    isUploading,
    handleFileChange,
    handleImage,
    handleDialogClose: () => {
      if (!isUploading) setPreviewUrl("");
    },
    triggerFileInput: () => fileInputRef.current?.click(),
  };
}
