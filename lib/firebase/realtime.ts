import { db } from './firebase';
import { collection, query, onSnapshot, orderBy, limit, where, Timestamp } from 'firebase/firestore';
import { UserActivity } from '@/types/activity';

interface RealtimeActivityOptions {
  onActivity: (activities: UserActivity[]) => void;
  onError: (error: Error) => void;
  filters?: {
    types?: UserActivity['type'][];
    userIds?: string[];
    since?: Date;
  };
  limit?: number;
}

export function subscribeToRealtimeActivity({
  onActivity,
  onError,
  filters,
  limit: limitCount = 50
}: RealtimeActivityOptions) {
  let q = collection(db, 'user_activities');

  // Build query with filters
  const constraints: any[] = [orderBy('timestamp', 'desc')];

  if (filters?.types?.length) {
    constraints.push(where('type', 'in', filters.types));
  }

  if (filters?.userIds?.length) {
    constraints.push(where('userId', 'in', filters.userIds));
  }

  if (filters?.since) {
    constraints.push(where('timestamp', '>=', Timestamp.fromDate(filters.since)));
  }

  constraints.push(limit(limitCount));

  q = query(q, ...constraints);

  // Subscribe to real-time updates
  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const activities = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as UserActivity[];
      onActivity(activities);
    },
    (error) => {
      onError(error);
    }
  );

  return unsubscribe;
}

// Optional: Add activity buffer to prevent too frequent UI updates
export class ActivityBuffer {
  private buffer: UserActivity[] = [];
  private timeoutId: NodeJS.Timeout | null = null;
  private readonly flushInterval: number;
  private readonly onFlush: (activities: UserActivity[]) => void;

  constructor(
    onFlush: (activities: UserActivity[]) => void,
    flushInterval: number = 1000
  ) {
    this.onFlush = onFlush;
    this.flushInterval = flushInterval;
  }

  add(activity: UserActivity) {
    this.buffer.push(activity);
    this.scheduleFlush();
  }

  private scheduleFlush() {
    if (this.timeoutId) return;

    this.timeoutId = setTimeout(() => {
      this.flush();
    }, this.flushInterval);
  }

  private flush() {
    if (this.buffer.length === 0) return;

    this.onFlush([...this.buffer]);
    this.buffer = [];
    this.timeoutId = null;
  }

  clear() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    this.buffer = [];
  }
}