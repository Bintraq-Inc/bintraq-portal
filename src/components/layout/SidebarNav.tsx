import { useState } from 'react';
import type { ReactElement } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { getVisibleNav } from '@/utils/navigation';

export interface SidebarNavProps {
  /** Icon-only rail: every link keeps an accessible name and a tooltip. */
  collapsed?: boolean;
  /** Clicking a section icon in the rail expands the sidebar first. */
  onExpand?: () => void;
  onNavigate?: () => void;
}

/**
 * Guide §5: direct sections show their links with icons; the others are dropdowns.
 * Only the dropdown holding the current page starts open; opening one closes the previous.
 * A section with a single visible link is shown directly.
 */
export function SidebarNav({ collapsed = false, onExpand, onNavigate }: SidebarNavProps): ReactElement {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const groups = getVisibleNav(user);
  const currentGroup = groups.find((g) => g.items.some((i) => i.href === pathname))?.label ?? null;
  const [openGroup, setOpenGroup] = useState<string | null>(currentGroup);
  const [lastPath, setLastPath] = useState(pathname);

  // Navigating elsewhere opens the section that holds the new page.
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpenGroup(currentGroup);
  }

  return (
    <nav className="dash-nav" aria-label="Main">
      {groups.map((group) => {
        if (group.direct || group.items.length === 1) {
          return group.items.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="dash-nav-link"
              aria-current={item.href === pathname ? 'page' : undefined}
              title={collapsed ? item.label : undefined}
              aria-label={collapsed ? item.label : undefined}
              onClick={onNavigate}
            >
              <item.icon size={19} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          ));
        }

        const id = `nav-group-${group.label.toLowerCase()}`;
        const open = openGroup === group.label && !collapsed;
        const isCurrent = currentGroup === group.label;
        return (
          <div
            key={group.label}
            className="dash-nav-group"
            data-open={open ? '' : undefined}
            data-current={isCurrent ? '' : undefined}
          >
            <button
              type="button"
              className="dash-nav-toggle"
              aria-expanded={open}
              aria-controls={id}
              title={collapsed ? group.label : undefined}
              aria-label={collapsed ? group.label : undefined}
              onClick={() => {
                if (collapsed) {
                  onExpand?.();
                  setOpenGroup(group.label);
                  return;
                }
                setOpenGroup(open ? null : group.label);
              }}
            >
              <group.icon size={19} aria-hidden="true" />
              <span>{group.label}</span>
              <ChevronDown size={16} aria-hidden="true" />
            </button>
            <div className="dash-nav-items" id={id}>
              <div>
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    className="dash-nav-link"
                    aria-current={item.href === pathname ? 'page' : undefined}
                    onClick={onNavigate}
                  >
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
