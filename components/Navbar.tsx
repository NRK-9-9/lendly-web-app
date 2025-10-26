'use client';

import Link from 'next/link';
import React, { useState } from 'react';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="border-b py-4">
      <div className="container flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <img src="/logo.svg" alt="Lendly" className="w-9 h-9" />
          <span className="font-semibold">Lendly</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden sm:flex items-center gap-4">
          <Link href="/browse">Browse</Link>
          <Link href="/list">List Item</Link>
          <Link href="/profile">Profile</Link>
          <Link href="/auth" className="px-3 py-1 border rounded">Sign in</Link>
          <ThemeToggle />
        </nav>

        {/* Mobile actions */}
        <div className="sm:hidden flex items-center gap-2">
          <ThemeToggle />
          <button
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((s) => !s)}
            className="p-2 rounded-md border"
          >
            {/* simple hamburger */}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {open ? <path d="M6 18L18 6M6 6l12 12" /> : <path d="M3 7h18M3 12h18M3 17h18" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      {open && (
        <div className="sm:hidden border-t">
          <div className="container py-3 flex flex-col gap-2">
            <Link href="/browse" onClick={() => setOpen(false)}>Browse</Link>
            <Link href="/list" onClick={() => setOpen(false)}>List Item</Link>
            <Link href="/profile" onClick={() => setOpen(false)}>Profile</Link>
            <Link href="/auth" className="inline-block px-3 py-1 border rounded" onClick={() => setOpen(false)}>Sign in</Link>
          </div>
        </div>
      )}
    </header>
  );
}