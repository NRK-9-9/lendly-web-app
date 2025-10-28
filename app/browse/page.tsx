'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const BrowseClient = dynamic(() => import('../../components/BrowseClient'), { ssr: false });

export default function Browse() {
  return (
    <section>
      <BrowseClient />
    </section>
  );
}