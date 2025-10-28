import { UserActivity } from '@/types/activity';

export interface ActivityMetrics {
  totalActivities: number;
  activityByType: Record<UserActivity['type'], number>;
  activeUsers: number;
  topUsers: Array<{
    userId: string;
    userEmail: string;
    activityCount: number;
  }>;
  dailyActivity: Array<{
    date: string;
    count: number;
  }>;
}

export function calculateMetrics(activities: UserActivity[]): ActivityMetrics {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.setDate(now.getDate() - 30));

  // Initialize metrics
  const metrics: ActivityMetrics = {
    totalActivities: activities.length,
    activityByType: {
      item_created: 0,
      item_updated: 0,
      item_deleted: 0,
      profile_updated: 0,
      login: 0,
      logout: 0
    },
    activeUsers: 0,
    topUsers: [],
    dailyActivity: []
  };

  // User activity tracking
  const userActivityCounts = new Map<string, number>();
  const activeUserIds = new Set<string>();
  const dailyActivityMap = new Map<string, number>();

  activities.forEach(activity => {
    // Count by type
    metrics.activityByType[activity.type]++;

    // Track user activity
    const prevCount = userActivityCounts.get(activity.userId) || 0;
    userActivityCounts.set(activity.userId, prevCount + 1);

    // Track active users (active in last 30 days)
    const activityDate = new Date(activity.timestamp);
    if (activityDate >= thirtyDaysAgo) {
      activeUserIds.add(activity.userId);
    }

    // Track daily activity
    const dateKey = activityDate.toISOString().split('T')[0];
    const dailyCount = dailyActivityMap.get(dateKey) || 0;
    dailyActivityMap.set(dateKey, dailyCount + 1);
  });

  // Set active users count
  metrics.activeUsers = activeUserIds.size;

  // Calculate top users
  metrics.topUsers = Array.from(userActivityCounts.entries())
    .map(([userId, count]) => ({
      userId,
      userEmail: activities.find(a => a.userId === userId)?.userEmail || 'Unknown',
      activityCount: count
    }))
    .sort((a, b) => b.activityCount - a.activityCount)
    .slice(0, 5);

  // Sort daily activity by date
  metrics.dailyActivity = Array.from(dailyActivityMap.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return metrics;
}