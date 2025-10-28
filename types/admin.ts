export type UserRole = 'admin' | 'moderator' | 'user';

export interface User {
  id: string;
  email: string;
  displayName: string | null;
  createdAt: Date;
  status: 'active' | 'banned';
  role: UserRole;
  banReason?: string;
  lastLoginAt?: Date;
  permissions?: {
    canBanUsers?: boolean;
    canManageItems?: boolean;
    canManageRoles?: boolean;
    canViewLogs?: boolean;
  };
}

export interface AdminLog {
  id: string;
  adminId: string;
  adminEmail: string;
  action: 'ban_user' | 'unban_user' | 'delete_item' | 'update_item' | 'create_item';
  targetId: string;
  targetType: 'user' | 'item';
  details: string;
  timestamp: Date;
}