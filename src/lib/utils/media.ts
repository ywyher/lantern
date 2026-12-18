export const mediaUrl = (key: string) =>
  `/api/s3/presigned-url?key=${encodeURIComponent(key)}`;
