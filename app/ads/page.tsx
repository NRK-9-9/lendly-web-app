'use client';
import React, { useState } from 'react';

export default function AdsPreview() {
  const [name, setName] = useState('Alex');

  return (
    <section className="space-y-6">
      <h2 className="text-2xl font-semibold">Ad banners preview</h2>

      <div className="card p-4">
        <h3 className="font-semibold">Banner (Large)</h3>
        <div className="mt-4">
          <img src="/ads/banner1.svg" alt="banner1" style={{ maxWidth: '100%' }} />
        </div>
      </div>

      <div className="card p-4">
        <h3 className="font-semibold">Banner (Leaderboard)</h3>
        <div className="mt-4">
          <img src="/ads/banner2.svg" alt="banner2" style={{ maxWidth: '100%' }} />
        </div>
      </div>

      <div className="card p-4">
        <h3 className="font-semibold">Personalized banner</h3>
        <div className="mt-3">
          <input value={name} onChange={(e) => setName(e.target.value)} className="border rounded p-2" />
        </div>
        <div className="mt-4">
          {/* Render personalized svg by injecting name into image via URL is tricky; just show placeholder with name below */}
          <img src="/ads/personalized.svg" alt="personalized" style={{ maxWidth: '100%' }} />
          <div className="mt-2 text-sm text-muted-foreground">Preview name: <strong>{name}</strong></div>
        </div>
      </div>

      <div className="text-sm text-muted-foreground">Tip: These banners are SVGs in <code>/public/ads</code>. You can export them to PNG using any vector editor if needed for ad platforms.</div>
    </section>
  );
}
