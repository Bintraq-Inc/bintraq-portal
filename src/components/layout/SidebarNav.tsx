import type { ReactElement } from 'react';
import { NavLink } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { NAV_GROUPS } from '@/utils/navigation';
import { getRoleScopedPath } from '@/utils/roleRouting';

export interface SidebarNavProps {
  /** Show text labels. Icon rail passes false; each link keeps an accessible name. */
  showLabels: boolean;
  onNavigate?: () => void;
}

export function SidebarNav({ showLabels, onNavigate }: SidebarNavProps): ReactElement {
  const { user } = useAuth();
  const groups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.roles || (user && item.roles.includes(user.role))),
  })).filter((group) => group.items.length > 0);
  return (
    <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4">
      {groups.map((group) => (
        <div key={group.label} className="mb-5">
          <p
            className={`mb-1 px-3 text-xs font-medium text-white/60 ${showLabels ? '' : 'sr-only'}`}
            id={`nav-${group.label}`}
          >
            {group.label}
          </p>
          <ul aria-labelledby={`nav-${group.label}`} className="space-y-0.5">
            {group.items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={user ? getRoleScopedPath(user.role, item.to) : item.to}
                  title={item.label}
                  aria-label={item.label}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                      showLabels ? '' : 'justify-center'
                    } ${isActive ? 'bg-brand-700 text-white' : 'text-white/80 hover:bg-white/10 hover:text-white'}`
                  }
                >
                  <item.icon className="size-5 shrink-0" aria-hidden="true" />
                  {showLabels && <span className="truncate">{item.label}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
