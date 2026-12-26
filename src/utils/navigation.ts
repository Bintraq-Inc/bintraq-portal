import {
  Activity,
  Briefcase,
  CalendarX2,
  ClipboardList,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Repeat,
  Settings,
  Radar,
  Trash2,
  Truck,
  UsersRound,
  Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import type { AuthUser, Permission, UserRole } from '@/types/Auth.types';
import { getRoleArea, getRoleScopedPath } from '@/utils/roleRouting';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  /** Items needing a permission still render, but the page shows an access notice without it. */
  permission?: Permission;
  /** When set, only these roles see the item; viewers see what staff see. */
  roles?: UserRole[];
}

export interface NavGroup {
  label: string;
  /** Section icon, shown on the dropdown toggle and in the collapsed rail. */
  icon: LucideIcon;
  /** Direct sections show their links with icons; others are dropdowns (guide §5.2). */
  direct?: boolean;
  items: NavItem[];
}

/** Groups follow staff tasks, matching UI_Rebuild_Prompt.md section 4. */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    icon: LayoutDashboard,
    direct: true,
    items: [
      { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard, roles: ['super_admin'] },
      { label: 'Billing', to: '/admin/billing', icon: Wallet, roles: ['cashier', 'super_admin'] },
      { label: 'Operations', to: '/admin/operations', icon: Briefcase, roles: ['staff', 'super_admin'] },
    ],
  },
  {
    label: 'Collections',
    icon: Truck,
    items: [
      {
        label: 'Scheduled pickups',
        to: '/admin/scheduled-waste',
        icon: Truck,
        roles: ['super_admin', 'cashier', 'staff'],
      },
      { label: 'Missed pickups', to: '/admin/missed-pickups', icon: CalendarX2, roles: ['super_admin', 'staff'] },
    ],
  },
  {
    label: 'Residents',
    icon: UsersRound,
    items: [
      { label: 'Subscriptions', to: '/admin/subscriptions', icon: Repeat, roles: ['super_admin', 'cashier'] },
      {
        label: 'Dustbin applications',
        to: '/admin/applications',
        icon: ClipboardList,
        roles: ['super_admin', 'staff'],
      },
      { label: 'Feedback', to: '/admin/feedback', icon: MessageSquare, roles: ['super_admin', 'staff'] },
    ],
  },
  {
    label: 'Communications',
    icon: Mail,
    items: [
      {
        label: 'Scheduled pickup messages',
        to: '/admin/messages/scheduled',
        icon: Mail,
        roles: ['super_admin', 'staff'],
      },
      {
        label: 'Missed pickup messages',
        to: '/admin/messages/missed-pickups',
        icon: Mail,
        roles: ['super_admin', 'staff'],
      },
      {
        label: 'Application messages',
        to: '/admin/messages/applications',
        icon: Mail,
        roles: ['super_admin', 'staff'],
      },
      {
        label: 'Subscription messages',
        to: '/admin/messages/subscriptions',
        icon: Mail,
        roles: ['super_admin', 'cashier'],
      },
    ],
  },
  {
    label: 'Monitoring',
    icon: Radar,
    items: [
      {
        label: 'Dustbins',
        to: '/admin/dustbins',
        icon: Trash2,
        permission: 'monitoring.view',
        roles: ['super_admin', 'staff'],
      },
      {
        label: 'Bin status logs',
        to: '/admin/dustbin-logs',
        icon: Activity,
        permission: 'monitoring.view',
        roles: ['super_admin', 'staff'],
      },
    ],
  },
  {
    label: 'Account',
    icon: Settings,
    direct: true,
    items: [{ label: 'Settings', to: '/admin/settings', icon: Settings, roles: ['super_admin', 'cashier', 'staff'] }],
  },
];

/** A link as the signed-in user sees it: role-scoped path and its section. */
export interface ResolvedNavItem extends NavItem {
  href: string;
  group: string;
}

/** Sections and links visible to this user, with role-scoped paths. */
export function getVisibleNav(user: AuthUser | null): Array<Omit<NavGroup, 'items'> & { items: ResolvedNavItem[] }> {
  return NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items
      .filter((item) => !item.roles || (user !== null && item.roles.includes(getRoleArea(user.role))))
      .map((item) => ({
        ...item,
        href: user ? getRoleScopedPath(user.role, item.to) : item.to,
        group: group.label,
      })),
  })).filter((group) => group.items.length > 0);
}

/** The visible link matching a pathname, used for the breadcrumb and page icon. */
export function findNavItem(user: AuthUser | null, pathname: string): ResolvedNavItem | undefined {
  return getVisibleNav(user)
    .flatMap((group) => group.items)
    .find((item) => item.href === pathname);
}
