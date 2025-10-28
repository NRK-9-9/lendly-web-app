import { UserActivity } from '@/types/activity';

export interface AdvancedMetrics {
  itemMetrics: {
    totalItems: number;
    itemsByCategory: Record<string, number>;
    itemsByStatus: Record<string, number>;
    averagePrice: number;
    priceRanges: {
      range: string;
      count: number;
    }[];
  };
  userMetrics: {
    newUsersOverTime: {
      date: string;
      count: number;
    }[];
    usersByStatus: Record<string, number>;
    engagementScore: {
      userId: string;
      email: string;
      score: number;
    }[];
    retentionRate: number;
  };
  timeMetrics: {
    hourlyActivity: Record<number, number>;
    weekdayActivity: Record<string, number>;
    peakHours: number[];
    seasonalTrends: {
      month: string;
      activity: number;
    }[];
  };
}

export function calculateAdvancedMetrics(
  activities: UserActivity[],
  items: any[],
  users: any[]
): AdvancedMetrics {
  const hourlyActivity: Record<number, number> = {};
  const weekdayActivity: Record<string, number> = {};
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  // Initialize counters
  for (let i = 0; i < 24; i++) hourlyActivity[i] = 0;
  weekdays.forEach(day => weekdayActivity[day] = 0);

  // Process activities for time-based metrics
  activities.forEach(activity => {
    const date = new Date(activity.timestamp);
    hourlyActivity[date.getHours()]++;
    weekdayActivity[weekdays[date.getDay()]]++;
  });

  // Find peak hours (top 3 busiest hours)
  const peakHours = Object.entries(hourlyActivity)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([hour]) => parseInt(hour));

  // Calculate price ranges for items
  const priceRanges = calculatePriceRanges(items);

  // Calculate user engagement scores
  const engagementScores = calculateUserEngagement(activities, users);

  // Calculate retention rate (users active in last 30 days / total users)
  const retentionRate = calculateRetentionRate(activities, users);

  return {
    itemMetrics: {
      totalItems: items.length,
      itemsByCategory: countByProperty(items, 'category'),
      itemsByStatus: countByProperty(items, 'status'),
      averagePrice: calculateAveragePrice(items),
      priceRanges
    },
    userMetrics: {
      newUsersOverTime: calculateNewUsersOverTime(users),
      usersByStatus: countByProperty(users, 'status'),
      engagementScore: engagementScores,
      retentionRate
    },
    timeMetrics: {
      hourlyActivity,
      weekdayActivity,
      peakHours,
      seasonalTrends: calculateSeasonalTrends(activities)
    }
  };
}

function countByProperty(items: any[], property: string): Record<string, number> {
  return items.reduce((acc, item) => {
    const value = item[property] || 'unknown';
    acc[value] = (acc[value] || 0) + 1;
    return acc;
  }, {});
}

function calculatePriceRanges(items: any[]): { range: string; count: number }[] {
  const ranges = [
    { min: 0, max: 10, label: '$0-$10' },
    { min: 10, max: 25, label: '$10-$25' },
    { min: 25, max: 50, label: '$25-$50' },
    { min: 50, max: 100, label: '$50-$100' },
    { min: 100, max: Infinity, label: '$100+' }
  ];

  const counts = ranges.map(range => ({
    range: range.label,
    count: items.filter(item => 
      item.price >= range.min && item.price < range.max
    ).length
  }));

  return counts;
}

function calculateUserEngagement(activities: UserActivity[], users: any[]) {
  const userActivities = activities.reduce((acc, activity) => {
    acc[activity.userId] = (acc[activity.userId] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return Object.entries(userActivities)
    .map(([userId, count]) => {
      const user = users.find(u => u.id === userId);
      return {
        userId,
        email: user?.email || 'Unknown',
        score: count // Basic score based on activity count
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 10); // Top 10 most engaged users
}

function calculateRetentionRate(activities: UserActivity[], users: any[]): number {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const activeUserIds = new Set(
    activities
      .filter(a => new Date(a.timestamp) >= thirtyDaysAgo)
      .map(a => a.userId)
  );

  return (activeUserIds.size / users.length) * 100;
}

function calculateNewUsersOverTime(users: any[]): { date: string; count: number }[] {
  const usersByDate = users.reduce((acc, user) => {
    const date = new Date(user.createdAt).toISOString().split('T')[0];
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return Object.entries(usersByDate)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

function calculateSeasonalTrends(activities: UserActivity[]): { month: string; activity: number }[] {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const activityByMonth = activities.reduce((acc, activity) => {
    const month = months[new Date(activity.timestamp).getMonth()];
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return months.map(month => ({
    month,
    activity: activityByMonth[month] || 0
  }));
}