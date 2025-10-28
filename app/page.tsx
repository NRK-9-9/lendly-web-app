'use client';

import Link from 'next/link';
import React from 'react';

export default function Home() {
  return (
    <section className="space-y-8">
      <div className="rounded-xl card p-8 grid md:grid-cols-2 gap-6 items-center">
        <div>
          <h1 className="text-3xl font-semibold">Lendly — Rent instead of buy</h1>
          <p className="mt-3 text-muted-foreground">Save money and reduce waste by borrowing from people nearby. List items in minutes, and request rentals with a few clicks.</p>
          <div className="mt-6 flex gap-4">
            <Link href="/browse" className="btn-accent hover:opacity-90 transition-opacity">Browse items</Link>
            <Link href="/list" className="px-4 py-2 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">List your item</Link>
          </div>
        </div>
        <div className="flex items-center justify-center">
          <img src="/logo.svg" alt="Lendly" className="w-48 h-48 opacity-90" />
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="card p-4">
          <h4 className="font-semibold">Easy listings</h4>
          <p className="text-sm text-muted-foreground mt-2">Create a listing in under 2 minutes with photos and pricing.</p>
        </div>
        <div className="card p-4">
          <h4 className="font-semibold">Secure bookings</h4>
          <p className="text-sm text-muted-foreground mt-2">Message owners and confirm pickup times before paying.</p>
        </div>
        <div className="card p-4">
          <h4 className="font-semibold">Local & friendly</h4>
          <p className="text-sm text-muted-foreground mt-2">Find items near you — support your community and save resources.</p>
        </div>
      </div>
    </section>
  );
}