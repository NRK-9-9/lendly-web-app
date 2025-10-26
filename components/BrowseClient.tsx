'use client';
import React, { useEffect, useState } from 'react';
import { getListings } from '../lib/listings';
import ItemCard from './ItemCard';

export default function BrowseClient() {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const l = await getListings();
      // If Firestore is empty or not configured, fall back to a small set of demo items
      if (!l || (Array.isArray(l) && l.length === 0)) {
        const demo = [
          { id: 'demo-1', title: 'Electric Drill', pricePerDay: 12, images: ['/logo.svg'], category: 'Tools', location: 'Seattle' },
          { id: 'demo-2', title: 'Camping Tent (4P)', pricePerDay: 18, images: ['/logo.svg'], category: 'Outdoors', location: 'Portland' },
          { id: 'demo-3', title: 'Mirrorless Camera', pricePerDay: 45, images: ['/logo.svg'], category: 'Electronics', location: 'San Francisco' }
        ];
        setItems(demo as any[]);
      } else {
        setItems(l as any[]);
      }
    })();
  }, []);

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">Browse items</h2>
        <div className="flex gap-2">
          <input className="border rounded p-2" placeholder="Search by name, category, location" />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((it) => (
          <ItemCard key={it.id} item={{ id: it.id, title: it.title, pricePerDay: it.pricePerDay, image: (it.images && it.images[0]) || '/logo.svg', category: it.category, location: it.location }} />
        ))}
      </div>
    </section>
  );
}
