import { collection, addDoc, getDocs, query, orderBy, doc, deleteDoc, getDoc } from 'firebase/firestore';
import { db } from './firebase';

export type Listing = {
  title: string;
  description?: string;
  pricePerDay: number;
  images?: string[];
  category?: string;
  location?: string;
  ownerId?: string;
  createdAt?: any;
};

const listingsCol = collection(db, 'listings');

export async function createListing(listing: Listing) {
  const ref = await addDoc(listingsCol, {
    ...listing,
    createdAt: new Date()
  });
  return ref.id;
}

export async function getListings() {
  const q = query(listingsCol, orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getListingById(id: string) {
  const d = await getDoc(doc(db, 'listings', id));
  if (!d.exists()) return null;
  return { id: d.id, ...d.data() };
}

export async function deleteListing(id: string) {
  await deleteDoc(doc(db, 'listings', id));
}

export default {
  createListing,
  getListings,
  getListingById,
  deleteListing
};
