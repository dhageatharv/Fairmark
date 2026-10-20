/**
 * Application-wide constants.
 */

/** Maximum file upload size in bytes (10 MB) */
export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024;

/** Allowed evidence file MIME types */
export const ALLOWED_FILE_TYPES = [
  'image/png',
  'image/jpeg',
  'image/gif',
  'image/webp',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'application/zip',
] as const;

/** Signed URL expiry in seconds (5 minutes) */
export const SIGNED_URL_EXPIRY_SECONDS = 300;
