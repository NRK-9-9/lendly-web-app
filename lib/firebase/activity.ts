import { db } from './firebase';
import { collection, addDoc, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { UserActivity } from '@/types/activity';

const ACTIVITY_COLLECTION = 'user_activities';

export async function logUserActivity(activity: Omit<UserActivity, 'id' | 'timestamp'>): Promise<string> {
  const docRef = await addDoc(collection(db, ACTIVITY_COLLECTION), {
    ...activity,
    timestamp: new Date()
  });
  return docRef.id;
}

export async function getUserActivities(
  options: {
    userId?: string;
    type?: UserActivity['type'];
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  } = {}
): Promise<UserActivity[]> {
  let q = collection(db, ACTIVITY_COLLECTION);
  
  // Add filters
  if (options.userId) {
    q = query(q, where('userId', '==', options.userId));
  }
  if (options.type) {
    q = query(q, where('type', '==', options.type));
  }
  if (options.startDate) {
    q = query(q, where('timestamp', '>=', options.startDate));
  }
  if (options.endDate) {
    q = query(q, where('timestamp', '<=', options.endDate));
  }
  
  // Always sort by timestamp descending
  q = query(q, orderBy('timestamp', 'desc'));
  
  if (options.limit) {
    q = query(q, limit(options.limit));
  }

  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as UserActivity[];
}

// Utility function to extract client metadata
export function getClientMetadata() {
  return {
    userAgent: navigator.userAgent,
    ipAddress: '', // This should be filled server-side
    timestamp: new Date()
  };
}