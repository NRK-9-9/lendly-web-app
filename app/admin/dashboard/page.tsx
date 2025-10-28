'use client';

import { useEffect, useState } from 'react';
import { ActivityMetrics } from '@/lib/utils/analytics';
import { getUserActivities } from '@/lib/firebase/activity';
import { calculateMetrics } from '@/lib/utils/analytics';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import {
  Users,
  Activity,
  TrendingUp,
  Package,
  UserCheck,
  Calendar
} from 'lucide-react';

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState<ActivityMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadMetrics();
  }, []);

  async function loadMetrics() {
    try {
      const activities = await getUserActivities();
      const calculatedMetrics = calculateMetrics(activities);
      setMetrics(calculatedMetrics);
    } catch (err) {
      setError('Failed to load metrics');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-500">{error}</div>;
  if (!metrics) return null;

  const statCards = [
    {
      title: 'Total Activities',
      value: metrics.totalActivities,
      icon: <Activity className="w-6 h-6 text-blue-500" />,
      change: '+12% from last month'
    },
    {
      title: 'Active Users',
      value: metrics.activeUsers,
      icon: <Users className="w-6 h-6 text-green-500" />,
      change: '+5% from last month'
    },
    {
      title: 'Items Created',
      value: metrics.activityByType.item_created,
      icon: <Package className="w-6 h-6 text-purple-500" />,
      change: '+8% from last month'
    },
    {
      title: 'Active Sessions',
      value: metrics.activityByType.login,
      icon: <UserCheck className="w-6 h-6 text-yellow-500" />,
      change: '+15% from last month'
    }
  ];

  const activityTypeData = Object.entries(metrics.activityByType).map(([type, count]) => ({
    type: type.replace('_', ' '),
    count
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <div
            key={stat.title}
            className="bg-white dark:bg-gray-800 overflow-hidden rounded-lg shadow"
          >
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">{stat.icon}</div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                      {stat.title}
                    </dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {stat.value}
                      </div>
                      <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600">
                        {stat.change}
                      </div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Activity Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Activity by Type */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Activity by Type
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityTypeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#7c3aed" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daily Activity */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Daily Activity
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.dailyActivity}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#7c3aed" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Users */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Top Active Users
          </h3>
        </div>
        <div className="border-t border-gray-200 dark:border-gray-700">
          <ul role="list" className="divide-y divide-gray-200 dark:divide-gray-700">
            {metrics.topUsers.map((user) => (
              <li key={user.userId} className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    {user.userEmail}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {user.activityCount} activities
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}