'use client';

import { useEffect, useState } from 'react';
import { UserActivity } from '@/types/activity';
import { subscribeToRealtimeActivity } from '@/lib/firebase/realtime';
import { Bell, Activity, UserCheck, Package, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';

export default function RealtimeMonitor() {
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<UserActivity['type'] | 'all'>('all');

  useEffect(() => {
    const unsubscribe = subscribeToRealtimeActivity({
      onActivity: (newActivities) => {
        setActivities(newActivities);
        setError(null);
      },
      onError: (err) => {
        setError('Failed to load real-time activities');
        console.error(err);
      },
      filters: {
        types: filter === 'all' ? undefined : [filter],
        since: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
      }
    });

    return () => unsubscribe();
  }, [filter]);

  function getActivityIcon(type: UserActivity['type']) {
    switch (type) {
      case 'item_created':
        return <Package className="w-5 h-5 text-green-500" />;
      case 'item_updated':
        return <Activity className="w-5 h-5 text-yellow-500" />;
      case 'item_deleted':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'login':
        return <UserCheck className="w-5 h-5 text-blue-500" />;
      default:
        return <Bell className="w-5 h-5 text-gray-500" />;
    }
  }

  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Real-time Activity Monitor
          </h2>
          <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
            Live feed of system activities in the last 24 hours
          </p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as UserActivity['type'] | 'all')}
            className="rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-800 text-sm"
          >
            <option value="all">All Activities</option>
            <option value="item_created">Created Items</option>
            <option value="item_updated">Updated Items</option>
            <option value="item_deleted">Deleted Items</option>
            <option value="login">Logins</option>
            <option value="logout">Logouts</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 dark:bg-red-900 p-4">
          <div className="flex">
            <AlertTriangle className="h-5 w-5 text-red-400" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
                Error
              </h3>
              <div className="mt-2 text-sm text-red-700 dark:text-red-300">
                {error}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flow-root">
        <ul role="list" className="-mb-8">
          {activities.map((activity, activityIdx) => (
            <li key={activity.id}>
              <div className="relative pb-8">
                {activityIdx !== activities.length - 1 ? (
                  <span
                    className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200 dark:bg-gray-700"
                    aria-hidden="true"
                  />
                ) : null}
                <div className="relative flex space-x-3">
                  <div>
                    <span className="h-8 w-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center ring-8 ring-white dark:ring-gray-900">
                      {getActivityIcon(activity.type)}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                    <div>
                      <p className="text-sm text-gray-900 dark:text-white">
                        {activity.details}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        by {activity.userEmail}
                      </p>
                    </div>
                    <div className="whitespace-nowrap text-right text-sm text-gray-500 dark:text-gray-400">
                      {format(new Date(activity.timestamp), 'HH:mm:ss')}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}