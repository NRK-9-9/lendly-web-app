import { useAdminStore } from '@/lib/stores/adminStore';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutGrid, 
  Users, 
  FileText, 
  Settings,
  ChevronDown,
  LogOut
} from 'lucide-react';
import { useState } from 'react';
import { auth } from '@/lib/firebase/firebase';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  requiredPermission?: string;
}

const navItems: NavItem[] = [
  {
    href: '/admin',
    label: 'Items',
    icon: <LayoutGrid className="w-5 h-5" />
  },
  {
    href: '/admin/users',
    label: 'Users',
    icon: <Users className="w-5 h-5" />,
    requiredPermission: 'canManageRoles'
  },
  {
    href: '/admin/logs',
    label: 'Logs',
    icon: <FileText className="w-5 h-5" />,
    requiredPermission: 'canViewLogs'
  },
  {
    href: '/admin/settings',
    label: 'Settings',
    icon: <Settings className="w-5 h-5" />,
    requiredPermission: 'canManageRoles'
  }
];

export default function AdminNav() {
  const { user } = useAdminStore();
  const pathname = usePathname();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const filteredNavItems = navItems.filter(item => {
    if (!item.requiredPermission) return true;
    return user?.permissions?.[item.requiredPermission as keyof typeof user.permissions];
  });

  async function handleSignOut() {
    try {
      await auth.signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  }

  return (
    <nav className="bg-white dark:bg-gray-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <span className="text-xl font-bold text-gray-900 dark:text-white">
                Lendly Admin
              </span>
            </div>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-4">
              {filteredNavItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                      isActive
                        ? 'text-accent bg-accent/10'
                        : 'text-gray-900 dark:text-gray-300 hover:text-accent hover:bg-accent/5'
                    }`}
                  >
                    {item.icon}
                    <span className="ml-2">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center">
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent"
              >
                <span className="mr-2 text-gray-900 dark:text-gray-300">{user?.email}</span>
                <ChevronDown className="w-4 h-4 text-gray-500" />
              </button>

              {userMenuOpen && (
                <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white dark:bg-gray-800 ring-1 ring-black ring-opacity-5">
                  <div className="py-1">
                    <button
                      onClick={handleSignOut}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div className="sm:hidden">
        <div className="px-2 pt-2 pb-3 space-y-1">
          {filteredNavItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center px-3 py-2 rounded-md text-base font-medium ${
                  isActive
                    ? 'text-accent bg-accent/10'
                    : 'text-gray-900 dark:text-gray-300 hover:text-accent hover:bg-accent/5'
                }`}
              >
                {item.icon}
                <span className="ml-2">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}