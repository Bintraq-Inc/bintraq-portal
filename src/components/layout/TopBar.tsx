import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, ChevronDown, ChevronRight, LogOut, Menu, Moon, Search, Settings, Sun } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { findNavItem } from '@/utils/navigation';
import { getRoleHomePage, getRoleScopedPath, ROLE_LABELS } from '@/utils/roleRouting';
import { initials } from '@/utils/formatters';
import { useTheme } from '@/utils/theme';

export interface TopBarProps {
  onOpenMenu: () => void;
  onOpenSearch: () => void;
  onOpenAttention: () => void;
  attentionTotal: number;
}

/** Light / dark segmented switch. "Same as device" lives only on the Settings page. */
export function ThemeSwitch(): ReactElement {
  const [theme, setTheme] = useTheme();
  return (
    <div className="dash-switch">
      <div role="group" aria-label="Theme">
        <button type="button" aria-pressed={theme === 'light'} aria-label="Light" onClick={() => setTheme('light')}>
          <Sun size={16} aria-hidden="true" />
        </button>
        <button type="button" aria-pressed={theme === 'dark'} aria-label="Dark" onClick={() => setTheme('dark')}>
          <Moon size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function TopBar({ onOpenMenu, onOpenSearch, onOpenAttention, attentionTotal }: TopBarProps): ReactElement {
  const { user, signOut } = useAuth();
  const { notify } = useToast();
  const { pathname } = useLocation();
  const menuRef = useRef<HTMLDetailsElement>(null);
  const current = findNavItem(user, pathname);

  // Close the account menu on navigation, outside click and Escape.
  useEffect(() => {
    if (menuRef.current) menuRef.current.open = false;
  }, [pathname]);
  useEffect(() => {
    const onPointer = (e: MouseEvent) => {
      const menu = menuRef.current;
      if (menu?.open && !menu.contains(e.target as Node)) menu.open = false;
    };
    const onKey = (e: KeyboardEvent) => {
      const menu = menuRef.current;
      if (e.key === 'Escape' && menu?.open) {
        menu.open = false;
        menu.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {
      notify('error', 'Sign-out could not be confirmed by the server. You have been signed out on this device.');
    }
  };

  return (
    <header className="dash-topbar">
      <div className="dash-topbar-leading">
        <button
          type="button"
          className="dash-icon-button dash-mobile-menu"
          aria-label="Open navigation"
          onClick={onOpenMenu}
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <nav className="dash-breadcrumb" aria-label="Breadcrumb">
          <Link to={user ? getRoleHomePage(user.role) : '/'}>Bintraq</Link>
          {current && current.group !== 'Overview' && current.group !== 'Account' && (
            <>
              <ChevronRight size={13} aria-hidden="true" />
              <span>{current.group}</span>
            </>
          )}
          <ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">{current?.label ?? 'Page'}</span>
        </nav>
      </div>

      <div className="dash-topbar-actions">
        <button type="button" className="dash-search-trigger" aria-label="Search pages" onClick={onOpenSearch}>
          <Search size={16} aria-hidden="true" />
          <span>Search pages</span>
          <kbd>Ctrl K</kbd>
        </button>
        <button
          type="button"
          className="dash-icon-button"
          aria-label={attentionTotal > 0 ? `Needs attention: ${attentionTotal} items` : 'Needs attention'}
          onClick={onOpenAttention}
        >
          <Bell size={19} aria-hidden="true" />
          {attentionTotal > 0 && (
            <span className="dash-count-dot" aria-hidden="true">
              {attentionTotal > 99 ? '99+' : attentionTotal}
            </span>
          )}
        </button>
        <div className="dash-switches">
          <ThemeSwitch />
        </div>
        <details className="dash-user-menu" ref={menuRef}>
          <summary aria-label="Account menu">
            <span className="dash-avatar" aria-hidden="true">
              {initials(user?.displayName)}
            </span>
            <ChevronDown size={13} aria-hidden="true" />
          </summary>
          <nav aria-label="Account">
            <div>
              <strong>{user?.displayName}</strong>
              <small>{user ? (ROLE_LABELS[user.role] ?? user.role) : ''}</small>
            </div>
            <Link to={getRoleScopedPath(user?.role ?? 'super_admin', '/admin/settings')}>
              <Settings size={17} aria-hidden="true" />
              Settings
            </Link>
            <button type="button" onClick={() => void handleSignOut()}>
              <LogOut size={17} aria-hidden="true" />
              Sign out
            </button>
          </nav>
        </details>
      </div>
    </header>
  );
}
