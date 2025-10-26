import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';

export type UserAdmin = {
  uid: string;
  email?: string | null;
  phone?: string | null;
  role?: string;
  banned?: boolean;
};

export async function getAllUsers() {
  const col = collection(db, 'users');
  const snap = await getDocs(col);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function setUserRole(uid: string, role: string) {
  const d = doc(db, 'users', uid);
  await updateDoc(d, { role });
}

export async function setUserBanned(uid: string, banned: boolean) {
  const d = doc(db, 'users', uid);
  await updateDoc(d, { banned });
}

export default { getAllUsers, setUserRole, setUserBanned };
