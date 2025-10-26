import React from 'react';

export default function Footer() {
  return (
    <footer className="border-t py-6 mt-8">
      <div className="container text-center text-sm">© {new Date().getFullYear()} Lendly — Built with care.</div>
    </footer>
  );
}