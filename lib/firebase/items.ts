import { db } from './firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, getDoc, query, where, orderBy, limit } from 'firebase/firestore';
import { Item, ItemCreateInput, ItemUpdateInput } from '@/types/item';

const ITEMS_COLLECTION = 'items';

export async function createItem(item: ItemCreateInput): Promise<string> {
  const docRef = await addDoc(collection(db, ITEMS_COLLECTION), {
    ...item,
    createdAt: new Date(),
    updatedAt: new Date()
  });
  return docRef.id;
}

export async function updateItem(id: string, updates: ItemUpdateInput): Promise<void> {
  const docRef = doc(db, ITEMS_COLLECTION, id);
  await updateDoc(docRef, {
    ...updates,
    updatedAt: new Date()
  });
}

export async function deleteItem(id: string): Promise<void> {
  const docRef = doc(db, ITEMS_COLLECTION, id);
  await deleteDoc(docRef);
}

export async function getItem(id: string): Promise<Item | null> {
  const docRef = doc(db, ITEMS_COLLECTION, id);
  const docSnap = await getDoc(docRef);
  
  if (!docSnap.exists()) {
    return null;
  }
  
  return {
    id: docSnap.id,
    ...docSnap.data()
  } as Item;
}

export async function listItems(options?: {
  category?: string;
  status?: Item['status'];
  ownerId?: string;
  limit?: number;
}): Promise<Item[]> {
  let q = collection(db, ITEMS_COLLECTION);
  
  // Build query based on options
  if (options?.category) {
    q = query(q, where('category', '==', options.category));
  }
  if (options?.status) {
    q = query(q, where('status', '==', options.status));
  }
  if (options?.ownerId) {
    q = query(q, where('ownerId', '==', options.ownerId));
  }
  
  // Always sort by creation date, newest first
  q = query(q, orderBy('createdAt', 'desc'));
  
  if (options?.limit) {
    q = query(q, limit(options.limit));
  }
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as Item[];
}