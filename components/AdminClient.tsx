'use client';
import React, { useEffect, useState } from 'react';
import { getListings, deleteListing } from '../lib/listings';
import { getAllUsers, setUserRole, setUserBanned } from '../lib/admin';
import useStore from '../store/useStore';

export default function AdminClient() {
  const [listings, setListings] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const current = useStore((s) => s.user);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const l = await getListings();
      setListings(l as any[]);
      const u = await getAllUsers();
      setUsers(u as any[]);
      setLoading(false);
    })();
  }, []);

  async function handleDeleteListing(id: string) {
    if (!confirm('Delete listing?')) return;
    await deleteListing(id);
    setListings((s) => s.filter((x) => x.id !== id));
  }

  async function handlePromote(uid: string) {
    if (!confirm('Promote user to admin?')) return;
    await setUserRole(uid, 'admin');
    setUsers((s) => s.map((u) => (u.uid === uid ? { ...u, role: 'admin' } : u)));
  }

  async function handleBan(uid: string, banned: boolean) {
    if (!confirm((banned ? 'Unban' : 'Ban') + ' user?')) return;
    await setUserBanned(uid, !banned);
    setUsers((s) => s.map((u) => (u.uid === uid ? { ...u, banned: !banned } : u)));
  }

  // very simple guard: only show if current user has role 'admin'
  // (we assume the user doc is updated to include role)
  const isAdmin = (current as any)?.uid && users.find((u) => u.uid === current?.uid && u.role === 'admin');
  if (!isAdmin) {
    return <div className="card p-4">Admin dashboard is hidden — only visible to admins.</div>;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Admin dashboard</h2>
      {loading && <div>Loading...</div>}

      <section className="card p-4">
        <h3 className="font-semibold">Listings</h3>
        <div className="mt-2 grid gap-2">
          {listings.map((l) => (
            <div key={l.id} className="p-3 border rounded flex justify-between items-center">
              <div>
                <div className="font-semibold">{l.title}</div>
                <div className="text-sm">{l.ownerId} — ${l.pricePerDay}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleDeleteListing(l.id)} className="px-2 py-1 border rounded text-red-600">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-4">
        <h3 className="font-semibold">Users</h3>
        <div className="mt-2 grid gap-2">
          {users.map((u) => (
            <div key={u.uid} className="p-3 border rounded flex justify-between items-center">
              <div>
                <div className="font-semibold">{u.email || u.phone || u.uid}</div>
                <div className="text-sm">Role: {u.role || 'user'} — Banned: {String(u.banned || false)}</div>
              </div>
              <div className="flex gap-2">
                {u.role !== 'admin' && <button onClick={() => handlePromote(u.uid)} className="px-2 py-1 border rounded">Promote</button>}
                <button onClick={() => handleBan(u.uid, u.banned)} className="px-2 py-1 border rounded text-red-600">{u.banned ? 'Unban' : 'Ban'}</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
