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
  Trash2,
  Truck,
  Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import type { Permission, UserRole } from '@/types/Auth.types';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  /** Items needing a permission still render, but the page shows an access notice without it. */
  permission?: Permission;
  /** When set, only these roles see the item. */
  roles?: UserRole[];
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

/** Groups follow staff tasks, matching UI_Rebuild_Prompt.md section 4. */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard, roles: ['super_admin'] },
      { label: 'Billing', to: '/admin/billing', icon: Wallet, roles: ['cashier', 'super_admin'] },
      { label: 'Operations', to: '/admin/operations', icon: Briefcase, roles: ['staff', 'super_admin'] },
    ],
  },
  {
    label: 'Collections',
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
        label: 'Subscription messages',
        to: '/admin/messages/subscriptions',
        icon: Mail,
        roles: ['super_admin', 'cashier'],
      },
    ],
  },
  {
    label: 'Monitoring',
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
    items: [{ label: 'Settings', to: '/admin/settings', icon: Settings, roles: ['super_admin', 'cashier', 'staff'] }],
  },
];
