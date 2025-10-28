import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getStorage, connectStorageEmulator } from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

// Optionally connect to local emulators for easier local development and
// to disable SMS/recaptcha verification during testing. To enable, set the
// following environment variables in your .env.local (only for local dev):
// NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST=http://localhost:9099
// NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST=localhost:8080
// NEXT_PUBLIC_FIREBASE_STORAGE_EMULATOR_HOST=localhost:9199
// The code below will only attempt to connect when running in the browser.
if (typeof window !== 'undefined') {
  try {
    const authEmu = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST;
    const firestoreEmu = process.env.NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST;
    const storageEmu = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_EMULATOR_HOST;

    if (authEmu) {
      // connectAuthEmulator expects a URL like "http://localhost:9099"
      connectAuthEmulator(auth, authEmu, { disableWarnings: true });
      // When connected to the emulator, firebase auth will set
      // auth.settings.appVerificationDisabledForTesting = true under the hood.
      console.info('[firebase] connected auth to emulator at', authEmu);
    }

    if (firestoreEmu) {
      const [host, portStr] = firestoreEmu.split(':');
      const port = Number(portStr || 8080);
      connectFirestoreEmulator(db, host, port);
      console.info('[firebase] connected firestore to emulator at', firestoreEmu);
    }

    if (storageEmu) {
      const [host, portStr] = storageEmu.split(':');
      const port = Number(portStr || 9199);
      connectStorageEmulator(storage, host, port);
      console.info('[firebase] connected storage to emulator at', storageEmu);
    }
  } catch (e) {
    // Log but don't crash the app if emulator connection fails
    // during deployments or missing env vars.
    console.warn('[firebase] failed to connect to emulator(s):', e);
  }
}

export { app, db, auth, storage };