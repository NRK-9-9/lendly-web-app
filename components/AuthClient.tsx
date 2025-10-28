'use client';
import React, { useEffect, useState } from 'react';
import { auth } from '@/lib/firebase/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  ConfirmationResult
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';
import useStore from '../store/useStore';

export default function AuthClient() {
  const setUser = useStore((s) => s.setUser);
  const user = useStore((s) => s.user);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (u) {
        setUser({ uid: u.uid, email: u.email, phone: u.phoneNumber });
        // ensure user doc exists in Firestore
        (async () => {
          try {
            const userRef = doc(db, 'users', u.uid);
            const snap = await getDoc(userRef);
            if (!snap.exists()) {
              await setDoc(userRef, {
                uid: u.uid,
                email: u.email || null,
                phone: u.phoneNumber || null,
                role: 'user',
                banned: false,
                createdAt: new Date()
              });
            } else {
              // update basic fields
              await setDoc(userRef, { email: u.email || null, phone: u.phoneNumber || null }, { merge: true });
            }
          } catch (e) {
            // ignore for now
            console.error('failed to ensure user doc', e);
          }
        })();
      } else {
        setUser(null);
      }
    });
    return () => unsub();
  }, [setUser]);

  // Email flows
  async function handleSignUpEmail(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      setMessage(err?.message || 'Failed to sign up');
    }
  }

  async function handleSignInEmail(e: React.FormEvent) {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      setMessage(err?.message || 'Failed to sign in');
    }
  }

  function handleSignOut() {
    signOut(auth);
  }

  // Phone OTP flows
  async function initRecaptcha() {
    if (typeof window === 'undefined') return;
    if (!auth) {
      console.error('Firebase auth is not initialized before Recaptcha setup');
      return null;
    }

    if (!(window as any).recaptchaVerifier) {
      try {
        // firebase typings may differ by version; cast to any to avoid TS signature issues
        (window as any).recaptchaVerifier = new (RecaptchaVerifier as any)(
          'recaptcha-container',
          { size: 'invisible' },
          auth
        );
      } catch (e) {
        console.error('Failed to initialize RecaptchaVerifier', e);
        return null;
      }
    }

    return (window as any).recaptchaVerifier;
  }

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    try {
      const verifier = await initRecaptcha();
      if (!verifier) return setMessage('Recaptcha initialization failed');
      const confirmationResult = await signInWithPhoneNumber(auth, phone, verifier);
      setConfirmation(confirmationResult as ConfirmationResult);
      setMessage('OTP sent');
    } catch (err: any) {
      setMessage(err?.message || 'Failed to send OTP');
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (!confirmation) return setMessage('No OTP request found');
      await confirmation.confirm(otp);
    } catch (err: any) {
      setMessage(err?.message || 'Failed to verify OTP');
    }
  }

  return (
    <div className="max-w-md mx-auto card p-6 space-y-4">
      <div id="recaptcha-container"></div>
      <h3 className="text-lg font-semibold">Auth</h3>

      {user ? (
        <div className="space-y-2">
          <div>Signed in as <strong>{user.email || user.phone || user.uid}</strong></div>
          <button className="px-3 py-1 border rounded" onClick={handleSignOut}>Sign out</button>
        </div>
      ) : (
        <>
          <form onSubmit={handleSignInEmail} className="grid gap-2">
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="border rounded p-2" />
            <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" className="border rounded p-2" />
            <div className="flex gap-2">
              <button onClick={handleSignInEmail} className="px-3 py-1 bg-indigo-600 text-white rounded">Sign in</button>
              <button onClick={handleSignUpEmail} className="px-3 py-1 border rounded">Sign up</button>
            </div>
          </form>

          <div className="border-t pt-4">
            <form onSubmit={handleSendOtp} className="grid gap-2">
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 555 555 5555" className="border rounded p-2" />
              <button className="px-3 py-1 bg-emerald-600 text-white rounded">Send OTP</button>
            </form>

            {confirmation && (
              <form onSubmit={handleVerifyOtp} className="mt-2 grid gap-2">
                <input value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter OTP" className="border rounded p-2" />
                <button className="px-3 py-1 bg-amber-600 text-white rounded">Verify OTP</button>
              </form>
            )}
          </div>
        </>
      )}

      {message && <div className="text-sm text-red-600">{message}</div>}
    </div>
  );
}
