import { db } from './firebase';
import { writeBatch, doc } from 'firebase/firestore';
import { User, UserRole } from '@/types/admin';
import { ROLE_PERMISSIONS } from './admin';

interface BatchOperation {
  userId: string;
  operation: 'ban' | 'unban' | 'updateRole' | 'delete';
  data?: {
    role?: UserRole;
    banReason?: string;
  };
}

export async function batchUpdateUsers(operations: BatchOperation[], adminEmail: string): Promise<void> {
  const batch = writeBatch(db);
  const timestamp = new Date();

  for (const op of operations) {
    const userRef = doc(db, 'users', op.userId);
    const logRef = doc(db, 'admin_logs', crypto.randomUUID());

    switch (op.operation) {
      case 'ban':
        batch.update(userRef, {
          status: 'banned',
          banReason: op.data?.banReason,
          updatedAt: timestamp
        });
        batch.set(logRef, {
          adminEmail,
          action: 'ban_user',
          targetId: op.userId,
          targetType: 'user',
          details: `Banned user. Reason: ${op.data?.banReason}`,
          timestamp
        });
        break;

      case 'unban':
        batch.update(userRef, {
          status: 'active',
          banReason: null,
          updatedAt: timestamp
        });
        batch.set(logRef, {
          adminEmail,
          action: 'unban_user',
          targetId: op.userId,
          targetType: 'user',
          details: 'Unbanned user',
          timestamp
        });
        break;

      case 'updateRole':
        if (!op.data?.role) continue;
        batch.update(userRef, {
          role: op.data.role,
          permissions: ROLE_PERMISSIONS[op.data.role],
          updatedAt: timestamp
        });
        batch.set(logRef, {
          adminEmail,
          action: 'update_role',
          targetId: op.userId,
          targetType: 'user',
          details: `Updated user role to ${op.data.role}`,
          timestamp
        });
        break;

      case 'delete':
        batch.delete(userRef);
        batch.set(logRef, {
          adminEmail,
          action: 'delete_user',
          targetId: op.userId,
          targetType: 'user',
          details: 'Deleted user account',
          timestamp
        });
        break;
    }
  }

  await batch.commit();
}