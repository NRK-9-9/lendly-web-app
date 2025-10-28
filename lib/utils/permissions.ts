import { User, UserRole } from '@/types/admin';

// Define all possible permissions
export type Permission = 
  | 'manageUsers'
  | 'banUsers'
  | 'manageRoles'
  | 'viewLogs'
  | 'exportData'
  | 'manageItems'
  | 'deleteItems'
  | 'viewAnalytics'
  | 'manageSettings'
  | 'viewUserDetails';

// Define role-based permissions
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    'manageUsers',
    'banUsers',
    'manageRoles',
    'viewLogs',
    'exportData',
    'manageItems',
    'deleteItems',
    'viewAnalytics',
    'manageSettings',
    'viewUserDetails'
  ],
  moderator: [
    'banUsers',
    'viewLogs',
    'manageItems',
    'deleteItems',
    'viewAnalytics',
    'viewUserDetails'
  ],
  user: []
};

export function hasPermission(user: User | null, permission: Permission): boolean {
  if (!user || !user.role) return false;
  return ROLE_PERMISSIONS[user.role].includes(permission);
}

export function hasAnyPermission(user: User | null, permissions: Permission[]): boolean {
  if (!user || !user.role) return false;
  return permissions.some(permission => ROLE_PERMISSIONS[user.role].includes(permission));
}

export function hasAllPermissions(user: User | null, permissions: Permission[]): boolean {
  if (!user || !user.role) return false;
  return permissions.every(permission => ROLE_PERMISSIONS[user.role].includes(permission));
}

// Custom hook for permission checks
export function usePermissions(user: User | null) {
  return {
    can: (permission: Permission) => hasPermission(user, permission),
    canAny: (permissions: Permission[]) => hasAnyPermission(user, permissions),
    canAll: (permissions: Permission[]) => hasAllPermissions(user, permissions),
    permissions: user?.role ? ROLE_PERMISSIONS[user.role] : []
  };
}