'use client';

import { useState, useEffect } from 'react';
import { User, UserRole } from '@/types/admin';
import { getUsers, banUser, unbanUser, updateUserRole } from '@/lib/firebase/admin';
import { useAdminStore } from '@/lib/stores/adminStore';

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [banReason, setBanReason] = useState('');
  const [showBanModal, setShowBanModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const { user: currentUser } = useAdminStore();

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    try {
      const fetchedUsers = await getUsers();
      setUsers(fetchedUsers);
      setError(null);
    } catch (err) {
      setError('Failed to load users');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function openBanModal(user: User) {
    setSelectedUser(user);
    setBanReason('');
    setShowBanModal(true);
  }

  async function handleRoleChange(userId: string, newRole: UserRole) {
    if (!currentUser?.email || !currentUser.permissions?.canManageRoles) return;

    try {
      await updateUserRole(userId, newRole, currentUser.email);
      await loadUsers();
    } catch (err) {
      setError('Failed to update user role');
      console.error(err);
    }
  }

  async function handleBanUser() {
    if (!selectedUser || !currentUser?.email) return;

    try {
      await banUser(selectedUser.id, banReason, currentUser.email);
      setShowBanModal(false);
      await loadUsers();
    } catch (err) {
      setError('Failed to ban user');
      console.error(err);
    }
  }

  async function handleUnbanUser(userId: string) {
    if (!currentUser?.email) return;
    
    try {
      await unbanUser(userId, currentUser.email);
      await loadUsers();
    } catch (err) {
      setError('Failed to unban user');
      console.error(err);
    }
  }

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Users</h1>
          <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
            Manage user accounts and permissions
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
          <thead>
            <tr>
              <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Email</th>
              <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Role</th>
              <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Status</th>
              <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Joined</th>
              <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
            {users.map((user) => (
              <tr key={user.id}>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900 dark:text-gray-100">
                  {user.email}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm">
                  <select
                    value={user.role}
                    onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                    disabled={!currentUser?.permissions?.canManageRoles}
                    className={`rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-800 text-sm ${
                      !currentUser?.permissions?.canManageRoles ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    <option value="user">User</option>
                    <option value="moderator">Moderator</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm">
                  <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
                    user.status === 'banned' 
                      ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' 
                      : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  }`}>
                    {user.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900 dark:text-gray-100">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm">
                  {user.status === 'active' ? (
                    <button
                      onClick={() => openBanModal(user)}
                      className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                    >
                      Ban
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUnbanUser(user.id)}
                      className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                    >
                      Unban
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Ban User Modal */}
      {showBanModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Ban User</h3>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Reason for ban
              </label>
              <textarea
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 shadow-sm focus:border-accent focus:ring-accent sm:text-sm"
                rows={3}
                required
              />
            </div>
            <div className="mt-5 sm:mt-6 flex gap-3">
              <button
                onClick={handleBanUser}
                className="inline-flex justify-center rounded-md border border-transparent bg-red-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 sm:text-sm"
              >
                Ban User
              </button>
              <button
                onClick={() => setShowBanModal(false)}
                className="inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 text-base font-medium text-gray-700 dark:text-gray-200 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 sm:text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}