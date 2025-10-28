// Re-export the single firebase initialization from the deeper module so all imports
// in the codebase get the same FirebaseApp/auth/db/storage instances.
export { app, auth, db, storage } from './firebase/firebase';
export default undefined as unknown as typeof import('./firebase/firebase').app;