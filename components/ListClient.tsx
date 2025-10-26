'use client';
import React, { useState } from 'react';
import { uploadImages } from '../lib/storage';
import { createListing } from '../lib/listings';
import useStore from '../store/useStore';

export default function ListClient() {
  const user = useStore((s) => s.user);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [files, setFiles] = useState<FileList | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return setMessage('You must be signed in to list an item.');
    const priceNum = Number(price || 0);
    setMessage('Uploading images...');
    const uploaded = await uploadImages(files ? Array.from(files) : null);
    setMessage('Creating listing...');
    try {
      const id = await createListing({
        title,
        description,
        pricePerDay: priceNum,
        images: uploaded,
        ownerId: user.uid,
        createdAt: new Date()
      });
      setMessage('Listing created: ' + id);
      setTitle('');
      setDescription('');
      setPrice('');
      setFiles(null);
    } catch (err: any) {
      setMessage(err?.message || 'Failed to create listing');
    }
  }

  return (
    <div className="card p-6 max-w-xl mx-auto">
      <h3 className="text-lg font-semibold">List an item</h3>
      <form onSubmit={handleSubmit} className="mt-4 grid gap-3">
        <input value={title} onChange={(e) => setTitle(e.target.value)} className="border rounded p-2" placeholder="Title" />
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="border rounded p-2" placeholder="Description" />
        <input value={price} onChange={(e) => setPrice(e.target.value)} className="border rounded p-2" placeholder="Price per day" />
        <input type="file" multiple onChange={(e) => setFiles(e.target.files)} className="border rounded p-2" />
  <button className="btn-accent">Create listing</button>
      </form>
      {message && <div className="mt-2 text-sm">{message}</div>}
    </div>
  );
}
