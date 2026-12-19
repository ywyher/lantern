import { useEffect, useState } from "react";
import { toast } from "sonner";
import { IMAGE_TYPES, MAX_IMAGE_SIZE } from "@/lib/constants/image";
import { useFileUpload } from "@/lib/hooks/use-file-upload";
import { useTranslation } from "@/lib/hooks/use-translation";
import type { Gif } from "@/lib/schemas";

/** Holds the one image or GIF a post or comment can carry. */
export function useAttachment() {
  const { t } = useTranslation();
  const { handleUpload } = useFileUpload();
  const [file, setFile] = useState<File | null>(null);
  const [gif, setGif] = useState<Gif | null>(null);
  const [alt, setAlt] = useState("");
  const [filePreview, setFilePreview] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setFilePreview(url);
    return () => {
      URL.revokeObjectURL(url);
      setFilePreview(null);
    };
  }, [file]);

  function clear() {
    setFile(null);
    setGif(null);
    setAlt("");
  }
  function selectFile(image?: File) {
    if (!image) return;
    if (!IMAGE_TYPES.includes(image.type) || image.size > MAX_IMAGE_SIZE) {
      toast.error(t("invalidImage"));
      return;
    }
    setGif(null);
    setFile(image);
  }
  function selectGif(choice: Gif) {
    setFile(null);
    setGif(choice);
  }
  /** Uploads the image if there is one. Returns null when that fails. */
  async function prepare() {
    if (!file) return { gif: gif ?? undefined, alt };
    const { name } = await handleUpload({ file });
    if (name) return { key: name, alt };
    toast.error(t("invalidImage"));
    return null;
  }
  return {
    hasAttachment: !!(file || gif),
    preview: gif?.url ?? filePreview,
    alt,
    setAlt,
    selectFile,
    selectGif,
    clear,
    prepare,
  };
}
export type Attachment = ReturnType<typeof useAttachment>;
