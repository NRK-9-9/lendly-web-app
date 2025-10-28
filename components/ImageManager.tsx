import { useState, useCallback } from 'react';
import { uploadImages } from '@/lib/firebase/storage';
import { compressImages } from '@/lib/utils/imageCompression';
import Image from 'next/image';
import { Loader2, XCircle } from 'lucide-react';

interface ImageManagerProps {
  existingImages?: string[];
  onImagesUpdate: (urls: string[]) => void;
  maxImages?: number;
}

export default function ImageManager({ 
  existingImages = [], 
  onImagesUpdate,
  maxImages = 5 
}: ImageManagerProps) {
  const [images, setImages] = useState<string[]>(existingImages);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;

    // Check if adding new files would exceed max
    if (images.length + files.length > maxImages) {
      setError(`Maximum ${maxImages} images allowed`);
      return;
    }

    // Validate file types and sizes
    const validFiles: File[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) {
        setError('Only image files are allowed');
        continue;
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError('Images must be less than 5MB');
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) return;

    setUploading(true);
    setError(null);

    try {
      const newImageUrls = await uploadImages(validFiles);
      const updatedImages = [...images, ...newImageUrls];
      setImages(updatedImages);
      onImagesUpdate(updatedImages);
    } catch (err) {
      setError('Failed to upload images');
      console.error(err);
    } finally {
      setUploading(false);
    }
  }

  function handleDrag(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    handleFiles(e.dataTransfer.files);
  }

  function removeImage(index: number) {
    const updatedImages = images.filter((_, i) => i !== index);
    setImages(updatedImages);
    onImagesUpdate(updatedImages);
  }

  return (
    <div className="space-y-4">
      {/* Image Preview Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {images.map((url, index) => (
            <div key={url} className="relative aspect-square">
              <Image
                src={url}
                alt={`Image ${index + 1}`}
                fill
                className="object-cover rounded-lg"
              />
              <button
                onClick={() => removeImage(index)}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload Area */}
      {images.length < maxImages && (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-6 text-center ${
            dragActive
              ? 'border-accent bg-accent/5'
              : 'border-gray-300 dark:border-gray-700'
          }`}
        >
          <input
            type="file"
            id="image-upload"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
            disabled={uploading}
          />
          <label
            htmlFor="image-upload"
            className="cursor-pointer text-accent hover:text-accent/80"
          >
            {uploading ? (
              <span>Uploading...</span>
            ) : (
              <>
                <span className="block text-sm">
                  Drop images here or click to upload
                </span>
                <span className="block text-xs mt-1 text-gray-500">
                  {images.length}/{maxImages} images (Max 5MB each)
                </span>
              </>
            )}
          </label>
        </div>
      )}

      {error && (
        <p className="text-red-500 text-sm mt-2">{error}</p>
      )}
    </div>
  );
}