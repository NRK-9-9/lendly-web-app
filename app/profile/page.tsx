import React from 'react';

export default function ProfilePage() {
  return (
    <section className="space-y-6">
      <h2 className="text-2xl font-semibold">Your profile</h2>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-4">Your listed items (editable)</div>
        <div className="card p-4">Your current rentals</div>
      </div>
    </section>
  );
}