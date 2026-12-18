import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { ProfileField } from "@/lib/commands";
import { useApp } from "@/lib/providers/member-provider";
import { useFileUpload } from "./use-file-upload";

export function useProfileFiles(field: ProfileField) {
  const { t, act } = useApp();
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
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 5242880
    ) {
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
      if (await act({ op: "profileMedia", field, key: name })) {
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
