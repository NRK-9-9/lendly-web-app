import './globals.css';
import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export const metadata = {
  title: 'Lendly',
  description: 'Give a second life to unused items — rent instead of sell.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Immediately set theme before React hydration to avoid flash */}
        <script dangerouslySetInnerHTML={{ __html: `try{(function(){var t=localStorage.getItem('theme');if(t==='dark'||t==='light'){document.documentElement.setAttribute('data-theme',t);}else if(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches){document.documentElement.setAttribute('data-theme','dark');}})();}catch(e){} ` }} />
      </head>
      <body>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1 container py-8">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}