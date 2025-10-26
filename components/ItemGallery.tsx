import React from 'react';

export default function ItemGallery({ images }: { images: string[] }) {
  return (
    <div className="space-y-2">
      <div className="w-full h-72 bg-gray-100 rounded-md flex items-center justify-center overflow-hidden">
        <img src={images && images.length ? images[0] : '/logo.svg'} alt="main" loading="lazy" className="object-cover h-full w-full" />
      </div>
      <div className="flex gap-2">
        {(images && images.length ? images : ['/logo.svg']).map((src, i) => (
          <div key={i} className="w-20 h-20 bg-gray-50 rounded-md flex items-center justify-center overflow-hidden">
            <img src={src} loading="lazy" className="object-cover w-full h-full" alt={`thumb-${i}`} />
          </div>
        ))}
      </div>
    </div>
  );
}