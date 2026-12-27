export const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
] as const;
export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB before client-side compression

export type ImageValidationError = 'invalid_type' | 'too_large' | null;

export function validateImageFile(file: File): ImageValidationError {
  const mime = (file.type || '').toLowerCase();
  const hasImageExt = /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name || '');
  if (!mime.startsWith('image/') && !hasImageExt) {
    return 'invalid_type';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'too_large';
  }
  return null;
}

/**
 * Compresses & crops/re-centers an image on an HTMLCanvasElement to keep uploads fast on mobile
 * while preserving the sender's actual photograph without storing EXIF metadata.
 */
export async function processAndCompressPhoto(
  source: File | Blob,
  crop: { zoom: number; offsetY: number } = { zoom: 1, offsetY: 50 },
  maxDimension = 1080
): Promise<File> {
  if (typeof createImageBitmap === 'undefined' && typeof Image === 'undefined') {
    return source instanceof File ? source : new File([source], 'portrait.jpg', { type: 'image/jpeg' });
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.readAsDataURL(source);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Failed to decode image'));
    el.src = dataUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return source instanceof File ? source : new File([source], 'portrait.jpg', { type: 'image/jpeg' });
  }

  const targetSize = Math.min(maxDimension, Math.max(img.width, img.height, 640));
  canvas.width = targetSize;
  canvas.height = targetSize;

  const minSide = Math.min(img.width, img.height);
  const zoom = Math.max(1, Math.min(2.5, crop.zoom));
  const cropSide = minSide / zoom;

  const sx = Math.max(0, (img.width - cropSide) / 2);
  const maxSy = Math.max(0, img.height - cropSide);
  const sy = (Math.max(0, Math.min(100, crop.offsetY)) / 100) * maxSy;

  ctx.drawImage(img, sx, sy, cropSide, cropSide, 0, 0, targetSize, targetSize);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.88);
  });

  if (!blob) {
    return source instanceof File ? source : new File([source], 'portrait.jpg', { type: 'image/jpeg' });
  }

  return new File([blob], 'seetha-jayanthi-portrait.jpg', { type: 'image/jpeg' });
}
