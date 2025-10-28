'use client';

import { useState, useEffect } from 'react';
import { AdminLog } from '@/types/admin';
import { getAdminLogs } from '@/lib/firebase/admin';

export default function LogsPage() {
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadLogs();
  }, []);

  async function loadLogs() {
    try {
      const fetchedLogs = await getAdminLogs();
      setLogs(fetchedLogs);
      setError(null);
    } catch (err) {
      setError('Failed to load admin logs');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function getActionColor(action: AdminLog['action']): string {
    switch (action) {
      case 'ban_user':
      case 'delete_item':
        return 'text-red-600 dark:text-red-400';
      case 'unban_user':
        return 'text-green-600 dark:text-green-400';
      case 'create_item':
        return 'text-blue-600 dark:text-blue-400';
      case 'update_item':
        return 'text-yellow-600 dark:text-yellow-400';
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  }

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Admin Logs</h1>
          <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
            A record of all administrative actions
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
          <thead>
            <tr>
              <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Timestamp</th>
              <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Admin</th>
              <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Action</th>
              <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Target</th>
              <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
            {logs.map((log) => (
              <tr key={log.id}>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900 dark:text-gray-100">
                  {new Date(log.timestamp).toLocaleString()}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900 dark:text-gray-100">
                  {log.adminEmail}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm">
                  <span className={getActionColor(log.action)}>
                    {log.action.replace('_', ' ')}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900 dark:text-gray-100">
                  {log.targetType}: {log.targetId}
                </td>
                <td className="px-3 py-4 text-sm text-gray-900 dark:text-gray-100">
                  {log.details}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}