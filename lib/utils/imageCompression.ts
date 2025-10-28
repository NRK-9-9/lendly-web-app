import imageCompression from 'browser-image-compression';

export interface CompressionOptions {
  maxSizeMB: number;
  maxWidthOrHeight: number;
  useWebWorker: boolean;
}

const defaultOptions: CompressionOptions = {
  maxSizeMB: 1,
  maxWidthOrHeight: 1920,
  useWebWorker: true
};

export async function compressImage(file: File, options: Partial<CompressionOptions> = {}): Promise<File> {
  const compressionOptions = {
    ...defaultOptions,
    ...options
  };

  try {
    return await imageCompression(file, compressionOptions);
  } catch (error) {
    console.error('Image compression failed:', error);
    return file; // Return original file if compression fails
  }
}

export async function compressImages(files: File[], options?: Partial<CompressionOptions>): Promise<File[]> {
  const compressionPromises = files.map(file => compressImage(file, options));
  return Promise.all(compressionPromises);
}