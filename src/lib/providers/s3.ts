import ky from "ky";
import { FILE_TYPES, FILE_UPLOAD_DEFAULT_OPTIONS } from "@/lib/constants/file";
import {
  validateFileSize,
  validateFileType,
  validateImageFile,
} from "@/lib/utils/file";
import type { UploadOptions, UploadResult } from "@/types/file";
import type { StorageProvider } from "@/types/storage";
export class S3Provider implements StorageProvider {
  async uploadFile(file: File, options: UploadOptions): Promise<UploadResult> {
    const config = { ...FILE_UPLOAD_DEFAULT_OPTIONS, ...options };
    const { acceptedTypes, maxSize } = config;

    // Resolve accepted file types
    const resolvedAcceptedTypes = acceptedTypes.flatMap(
      (typeKey) => FILE_TYPES[typeKey.toUpperCase() as keyof typeof FILE_TYPES],
    );

    // Validations
    if (!validateFileType(file, resolvedAcceptedTypes)) {
      return { message: null, error: "Invalid file type", name: null };
    }

    if (!validateFileSize(file, maxSize)) {
      return {
        message: null,
        error: `File too large, max file size is ${maxSize}mb`,
        name: null,
      };
    }

    const isValidImage = await validateImageFile(file);
    if (!isValidImage) {
      return {
        message: null,
        error: "Image file is corrupted or invalid",
        name: null,
      };
    }

    try {
      return await ky
        .post("/api/s3/presigned-url", { body: file, timeout: 30000 })
        .json<UploadResult>();
    } catch (error) {
      return {
        name: null,
        message: null,
        error: error instanceof Error ? error.message : "Failed to upload file",
      };
    }
  }
}
