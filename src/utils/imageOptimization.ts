import { Image, ImageSourcePropType } from 'react-native';

export interface ImagePreloadOptions {
  priority?: 'low' | 'normal' | 'high';
  cache?: boolean;
}

export async function preloadImages(
  sources: ImageSourcePropType[],
  options?: ImagePreloadOptions
): Promise<void> {
  const promises = sources.map((source) => {
    return new Promise<void>((resolve) => {
      if (typeof source === 'object' && source && 'uri' in source && source.uri) {
        Image.prefetch(source.uri)
          .then(() => resolve())
          .catch(() => resolve());
      } else {
        resolve();
      }
    });
  });

  await Promise.allSettled(promises);
}

export function getImageDimensions(
  uri: string
): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    Image.getSize(
      uri,
      (width, height) => {
        resolve({ width, height });
      },
      () => {
        resolve(null);
      }
    );
  });
}

export function calculateImageDimensions(
  originalWidth: number,
  originalHeight: number,
  maxWidth: number,
  maxHeight: number
): { width: number; height: number } {
  const ratio = Math.min(maxWidth / originalWidth, maxHeight / originalHeight);
  return {
    width: Math.round(originalWidth * ratio),
    height: Math.round(originalHeight * ratio),
  };
}

export function getOptimizedImageQuality(
  screenSize: 'small' | 'medium' | 'large'
): number {
  switch (screenSize) {
    case 'small':
      return 0.6;
    case 'medium':
      return 0.7;
    case 'large':
      return 0.8;
  }
}

export function shouldResizeImage(
  width: number,
  height: number,
  maxWidth: number
): boolean {
  return width > maxWidth;
}

export function getResizeDimensions(
  width: number,
  height: number,
  maxWidth: number
): { width: number; height: number } {
  if (width <= maxWidth) {
    return { width, height };
  }
  const ratio = maxWidth / width;
  return {
    width: maxWidth,
    height: Math.round(height * ratio),
  };
}
