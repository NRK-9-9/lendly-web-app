'use client';
import React, { useEffect, useState } from 'react';
import { getListingById } from '../lib/listings';
import ItemGallery from './ItemGallery';

export default function ItemClient({ id }: { id: string }) {
  const [item, setItem] = useState<any | null>(null);

  useEffect(() => {
    (async () => {
      const l = await getListingById(id);
      setItem(l as any);
    })();
  }, [id]);

  if (!item) return <div className="card p-4">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 card p-4">
          <ItemGallery images={(item.images as string[]) || ['/logo.svg']} />
        </div>
        <div className="card p-4">
          <h3 className="text-xl font-semibold">{item.title}</h3>
          <p className="mt-2">{item.description}</p>
          <div className="mt-4">
            <div className="text-2xl font-bold">${item.pricePerDay} / day</div>
            <button className="mt-4 btn-accent">Request to rent</button>
          </div>
        </div>
      </div>

      <div className="card p-4">Owner: {item.ownerId}</div>
    </div>
  );
}
