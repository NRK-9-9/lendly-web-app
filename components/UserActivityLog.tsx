'use client';

import { useState, useEffect } from 'react';
import { UserActivity } from '@/types/activity';
import { getUserActivities } from '@/lib/firebase/activity';
import { Calendar, Clock, User, Tag } from 'lucide-react';

export default function UserActivityLog() {
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<{
    type?: UserActivity['type'];
    startDate?: Date;
    endDate?: Date;
  }>({});

  useEffect(() => {
    loadActivities();
  }, [filter]);

  async function loadActivities() {
    try {
      const fetchedActivities = await getUserActivities({
        ...filter,
        limit: 50
      });
      setActivities(fetchedActivities);
      setError(null);
    } catch (err) {
      setError('Failed to load activities');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function formatTimestamp(date: Date): string {
    return new Date(date).toLocaleString();
  }

  function getActivityIcon(type: UserActivity['type']) {
    switch (type) {
      case 'item_created':
        return <Tag className="w-5 h-5 text-green-500" />;
      case 'item_updated':
        return <Tag className="w-5 h-5 text-yellow-500" />;
      case 'item_deleted':
        return <Tag className="w-5 h-5 text-red-500" />;
      case 'profile_updated':
        return <User className="w-5 h-5 text-blue-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  }

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">User Activity</h1>
          <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
            A list of all user activities and events
          </p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          <div className="flex space-x-4">
            <select
              value={filter.type || ''}
              onChange={(e) => setFilter(prev => ({ ...prev, type: e.target.value as UserActivity['type'] || undefined }))}
              className="rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-800 text-sm"
            >
              <option value="">All Activities</option>
              <option value="item_created">Created Items</option>
              <option value="item_updated">Updated Items</option>
              <option value="item_deleted">Deleted Items</option>
              <option value="profile_updated">Profile Updates</option>
              <option value="login">Logins</option>
              <option value="logout">Logouts</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 rounded-lg">
        <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Type</th>
              <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">User</th>
              <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Details</th>
              <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-900">
            {activities.map((activity) => (
              <tr key={activity.id}>
                <td className="py-4 pl-4 pr-3 text-sm">
                  <div className="flex items-center">
                    {getActivityIcon(activity.type)}
                    <span className="ml-2 text-gray-900 dark:text-gray-100">
                      {activity.type.replace('_', ' ')}
                    </span>
                  </div>
                </td>
                <td className="px-3 py-4 text-sm text-gray-900 dark:text-gray-100">
                  {activity.userEmail}
                </td>
                <td className="px-3 py-4 text-sm text-gray-500 dark:text-gray-400">
                  {activity.details}
                </td>
                <td className="px-3 py-4 text-sm text-gray-500 dark:text-gray-400">
                  {formatTimestamp(activity.timestamp)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}