export interface UserActivity {
  id: string;
  userId: string;
  userEmail: string;
  type: 'item_created' | 'item_updated' | 'item_deleted' | 'profile_updated' | 'login' | 'logout';
  details: string;
  timestamp: Date;
  metadata?: {
    itemId?: string;
    itemTitle?: string;
    changes?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
  };
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string | null;
  role: UserRole;
  status: 'active' | 'banned';
  createdAt: Date;
  lastLoginAt?: Date;
  stats: {
    totalListings: number;
    activeListings: number;
    completedRentals: number;
  };
}