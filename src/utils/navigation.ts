import {
  Activity,
  CalendarX2,
  ClipboardList,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Repeat,
  Settings,
  Trash2,
  Truck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import type { Permission } from '@/types/Auth.types';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  /** Items needing a permission still render, but the page shows an access notice without it. */
  permission?: Permission;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

/** Groups follow staff tasks, matching UI_Rebuild_Prompt.md section 4. */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Collections',
    items: [
      { label: 'Scheduled pickups', to: '/admin/scheduled-waste', icon: Truck },
      { label: 'Missed pickups', to: '/admin/missed-pickups', icon: CalendarX2 },
    ],
  },
  {
    label: 'Residents',
    items: [
      { label: 'Subscriptions', to: '/admin/subscriptions', icon: Repeat },
      { label: 'Dustbin applications', to: '/admin/applications', icon: ClipboardList },
      { label: 'Feedback', to: '/admin/feedback', icon: MessageSquare },
    ],
  },
  {
    label: 'Communications',
    items: [
      { label: 'Scheduled pickup messages', to: '/admin/messages/scheduled', icon: Mail },
      { label: 'Missed pickup messages', to: '/admin/messages/missed-pickups', icon: Mail },
      { label: 'Subscription messages', to: '/admin/messages/subscriptions', icon: Mail },
    ],
  },
  {
    label: 'Monitoring',
    items: [
      { label: 'Dustbins', to: '/admin/dustbins', icon: Trash2, permission: 'monitoring.view' },
      { label: 'Bin status logs', to: '/admin/dustbin-logs', icon: Activity, permission: 'monitoring.view' },
    ],
  },
  {
    label: 'Account',
    items: [{ label: 'Settings', to: '/admin/settings', icon: Settings }],
  },
];
