import { db, auth } from './firebase';
import { collection, addDoc, getDocs, doc, updateDoc, query, where, orderBy, limit } from 'firebase/firestore';
import { User, AdminLog, UserRole } from '@/types/admin';

const USERS_COLLECTION = 'users';
const ADMIN_LOGS_COLLECTION = 'admin_logs';

const ROLE_PERMISSIONS = {
  admin: {
    canBanUsers: true,
    canManageItems: true,
    canManageRoles: true,
    canViewLogs: true
  },
  moderator: {
    canBanUsers: true,
    canManageItems: true,
    canManageRoles: false,
    canViewLogs: true
  },
  user: {
    canBanUsers: false,
    canManageItems: false,
    canManageRoles: false,
    canViewLogs: false
  }
};

export async function banUser(userId: string, reason: string, adminEmail: string): Promise<void> {
  const userRef = doc(db, USERS_COLLECTION, userId);
  await updateDoc(userRef, {
    status: 'banned',
    banReason: reason
  });

  // Log the action
  await addAdminLog({
    adminId: auth.currentUser?.uid || 'unknown',
    adminEmail,
    action: 'ban_user',
    targetId: userId,
    targetType: 'user',
    details: `Banned user. Reason: ${reason}`
  });
}

export async function unbanUser(userId: string, adminEmail: string): Promise<void> {
  const userRef = doc(db, USERS_COLLECTION, userId);
  await updateDoc(userRef, {
    status: 'active',
    banReason: null
  });

  // Log the action
  await addAdminLog({
    adminId: auth.currentUser?.uid || 'unknown',
    adminEmail,
    action: 'unban_user',
    targetId: userId,
    targetType: 'user',
    details: 'Unbanned user'
  });
}

export async function getUsers(options?: {
  status?: User['status'];
  limit?: number;
}): Promise<User[]> {
  let q = collection(db, USERS_COLLECTION);

  if (options?.status) {
    q = query(q, where('status', '==', options.status));
  }

  q = query(q, orderBy('createdAt', 'desc'));

  if (options?.limit) {
    q = query(q, limit(options.limit));
  }

  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as User[];
}

export async function addAdminLog(log: Omit<AdminLog, 'id' | 'timestamp'>): Promise<string> {
  const docRef = await addDoc(collection(db, ADMIN_LOGS_COLLECTION), {
    ...log,
    timestamp: new Date()
  });
  return docRef.id;
}

export async function getAdminLogs(options?: {
  limit?: number;
  actionType?: AdminLog['action'];
}): Promise<AdminLog[]> {
  let q = collection(db, ADMIN_LOGS_COLLECTION);

  if (options?.actionType) {
    q = query(q, where('action', '==', options.actionType));
  }

  q = query(q, orderBy('timestamp', 'desc'));

  if (options?.limit) {
    q = query(q, limit(options.limit));
  }

  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as AdminLog[];
}