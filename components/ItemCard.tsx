import Link from 'next/link';
import React from 'react';

type Item = {
  id: string;
  title: string;
  image?: string;
  pricePerDay?: string;
  category?: string;
  location?: string;
};

export default function ItemCard({ item }: { item: Item }) {
  const price = item.pricePerDay ?? '—';
  return (
    <Link href={`/item/${item.id}`} className="card p-3 block hover:shadow-lg transition">
      <img src={item.image || '/logo.svg'} alt={item.title} loading="lazy" className="w-full h-40 object-cover rounded-md" />
      <div className="mt-3">
        <h3 className="font-semibold">{item.title}</h3>
        <div className="text-sm text-muted-foreground">{item.category ?? 'General'} • {item.location ?? 'Unknown'}</div>
        <div className="mt-2 font-bold">${price} / day</div>
      </div>
    </Link>
  );
}