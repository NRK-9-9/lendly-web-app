import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { UserActivity } from '@/types/activity';

export async function logUserActivity(
  activity: Omit<UserActivity, 'id' | 'timestamp'>
): Promise<string> {
  try {
    const activityDoc = await addDoc(collection(db, 'user_activities'), {
      ...activity,
      timestamp: serverTimestamp(),
    });
    return activityDoc.id;
  } catch (error) {
    console.error('Failed to log user activity:', error);
    throw error;
  }
}

export const createActivityDetails = {
  itemCreated: (title: string) => `Created new item: ${title}`,
  itemUpdated: (title: string, changes: string[]) =>
    `Updated item "${title}": ${changes.join(', ')}`,
  itemDeleted: (title: string) => `Deleted item: ${title}`,
  profileUpdated: (changes: string[]) =>
    `Updated profile: ${changes.join(', ')}`,
  login: (method: string = 'email') =>
    `Logged in via ${method}`,
  logout: () => 'Logged out',
};