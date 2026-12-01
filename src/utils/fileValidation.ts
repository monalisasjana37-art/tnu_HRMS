/**
 * Client-Side File Upload Validator
 * Enforces institutional security policy on file uploads:
 * - Rejects executable script extensions (.exe, .sh, .bat, .cmd, .js, .vbs, .py, .bin, .msi)
 * - Restricts to permitted document/image MIME types
 * - Enforces 10 MB maximum file size limit
 */

export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/zip',
  'application/x-zip-compressed',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export const BLOCKED_EXTENSIONS = [
  '.exe',
  '.sh',
  '.bat',
  '.cmd',
  '.js',
  '.vbs',
  '.py',
  '.msi',
  '.bin',
  '.jar',
  '.ps1',
];

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateUploadFile(file: File): { isValid: boolean; error?: string } {
  const ext = `.${file.name.split('.').pop()?.toLowerCase() || ''}`;

  if (BLOCKED_EXTENSIONS.includes(ext)) {
    return {
      isValid: false,
      error: `Security Alert: Executable scripts and binaries (${ext}) are strictly forbidden by university policy.`,
    };
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      isValid: false,
      error: 'Unsupported file format. Please upload PDF, PNG, JPG, WEBP, ZIP, DOC, or DOCX documents.',
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      isValid: false,
      error: `File size exceeds the 10 MB limit (Current: ${(file.size / (1024 * 1024)).toFixed(2)} MB).`,
    };
  }

  return { isValid: true };
}
