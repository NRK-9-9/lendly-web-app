import { Permission } from '@/lib/utils/permissions';
import { usePermissions } from '@/lib/utils/permissions';
import { User } from '@/types/admin';

interface ProtectedComponentProps {
  user: User | null;
  requiredPermission: Permission;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function PermissionGate({
  user,
  requiredPermission,
  children,
  fallback = null
}: ProtectedComponentProps) {
  const { can } = usePermissions(user);

  if (!can(requiredPermission)) {
    return fallback;
  }

  return children;
}

interface PermissionAnyGateProps {
  user: User | null;
  requiredPermissions: Permission[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function PermissionAnyGate({
  user,
  requiredPermissions,
  children,
  fallback = null
}: PermissionAnyGateProps) {
  const { canAny } = usePermissions(user);

  if (!canAny(requiredPermissions)) {
    return fallback;
  }

  return children;
}

interface PermissionAllGateProps {
  user: User | null;
  requiredPermissions: Permission[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function PermissionAllGate({
  user,
  requiredPermissions,
  children,
  fallback = null
}: PermissionAllGateProps) {
  const { canAll } = usePermissions(user);

  if (!canAll(requiredPermissions)) {
    return fallback;
  }

  return children;
}