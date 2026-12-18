import type { UploadOptions, UploadResult } from "@/types/file";

export interface StorageProvider {
  uploadFile: (file: File, options: UploadOptions) => Promise<UploadResult>;
}
