import * as ImageManipulator from 'expo-image-manipulator';
import { isLocalUri } from './imageValidation';

export interface CompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

export interface CompressionResult {
  uri: string;
  width: number;
  height: number;
  size: number;
}

const AVATAR_OPTIONS: CompressionOptions = {
  maxWidth: 400,
  maxHeight: 400,
  quality: 0.8,
};

const COVER_OPTIONS: CompressionOptions = {
  maxWidth: 1200,
  maxHeight: 800,
  quality: 0.8,
};

const BACKGROUND_OPTIONS: CompressionOptions = {
  maxWidth: 1200,
  maxHeight: 800,
  quality: 0.8,
};

export async function compressImage(
  uri: string,
  options: CompressionOptions = {}
): Promise<CompressionResult> {
  if (!isLocalUri(uri)) {
    return { uri, width: 0, height: 0, size: 0 };
  }

  const { maxWidth = 1200, maxHeight = 800, quality = 0.8 } = options;

  try {
    const actions: ImageManipulator.Action[] = [
      { resize: { width: maxWidth, height: maxHeight } },
    ];

    const result = await ImageManipulator.manipulateAsync(uri, actions, {
      compress: quality,
      format: ImageManipulator.SaveFormat.JPEG,
    });

    return {
      uri: result.uri,
      width: result.width,
      height: result.height,
      size: 0,
    };
  } catch (error) {
    if (__DEV__) {
      console.warn('[ImageCompression] Failed, using original:', error);
    }
    return { uri, width: 0, height: 0, size: 0 };
  }
}

export function compressAvatar(uri: string): Promise<CompressionResult> {
  return compressImage(uri, AVATAR_OPTIONS);
}

export function compressCover(uri: string): Promise<CompressionResult> {
  return compressImage(uri, COVER_OPTIONS);
}

export function compressBackground(uri: string): Promise<CompressionResult> {
  return compressImage(uri, BACKGROUND_OPTIONS);
}

export function getCompressionOptions(imageType: 'avatar' | 'cover' | 'background'): CompressionOptions {
  switch (imageType) {
    case 'avatar':
      return AVATAR_OPTIONS;
    case 'cover':
      return COVER_OPTIONS;
    case 'background':
      return BACKGROUND_OPTIONS;
  }
}
