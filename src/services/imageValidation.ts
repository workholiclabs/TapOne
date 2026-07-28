const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;

export interface ImageValidationResult {
  isValid: boolean;
  error?: string;
}

export function validateImageType(uri: string): ImageValidationResult {
  const lowerUri = uri.toLowerCase();
  const hasValidExtension = ALLOWED_EXTENSIONS.some((ext) => lowerUri.endsWith(ext));
  if (hasValidExtension) {
    return { isValid: true };
  }

  if (lowerUri.startsWith('content://') || lowerUri.startsWith('ph://') || lowerUri.startsWith('file://')) {
    return { isValid: true };
  }

  return {
    isValid: false,
    error: `Invalid file type. Allowed: JPEG, PNG, WEBP.`,
  };
}

export async function validateImage(uri: string): Promise<ImageValidationResult> {
  const typeResult = validateImageType(uri);
  if (!typeResult.isValid) return typeResult;

  return { isValid: true };
}

export function getStoragePath(
  ownerType: 'users' | 'cards',
  ownerId: string,
  imageType: string
): string {
  return `${ownerType}/${ownerId}/${imageType}`;
}

export function isLocalUri(uri: string): boolean {
  return uri.startsWith('file://') || uri.startsWith('content://');
}

export function isRemoteUrl(url: string): boolean {
  return url.startsWith('http://') || url.startsWith('https://') || url.startsWith('mock://');
}
