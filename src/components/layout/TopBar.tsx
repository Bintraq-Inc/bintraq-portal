import { useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { ChevronDown, LogOut, Menu, PanelLeftClose, PanelLeftOpen, User } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { JUBA_TIME_ZONE } from '@/utils/formatters';
import { ROLE_LABELS } from '@/utils/roleRouting';

export interface TopBarProps {
  onOpenMenu: () => void;
  onToggleSidebar: () => void;
  sidebarCollapsed: boolean;
}

export function TopBar({ onOpenMenu, onToggleSidebar, sidebarCollapsed }: TopBarProps): ReactElement {
  const { user, signOut } = useAuth();
  const { notify } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {
      notify('error', 'Sign-out could not be confirmed by the server. You have been signed out on this device.');
    }
  };

  const iconButton = 'size-10 items-center justify-center rounded-lg text-ink-700 hover:bg-canvas';

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-line-200 bg-surface px-4 md:h-16 md:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          aria-label="Open navigation menu"
          onClick={onOpenMenu}
          className={`${iconButton} flex md:hidden`}
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={onToggleSidebar}
          className={`${iconButton} hidden xl:flex`}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="size-5" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="size-5" aria-hidden="true" />
          )}
        </button>
        <p className="truncate text-sm font-semibold text-ink-950">
          Bintraq <span className="font-normal text-ink-500">· Juba operations</span>
        </p>
      </div>

      <div className="flex items-center gap-3">
        <p className="hidden text-xs text-ink-500 lg:block">Times in {JUBA_TIME_ZONE}</p>
        <div ref={rootRef} className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line-200 px-3 text-sm font-medium hover:bg-canvas"
          >
            <User className="size-4" aria-hidden="true" />
            <span className="max-w-32 truncate">{user?.displayName}</span>
            <ChevronDown className="size-4" aria-hidden="true" />
          </button>
          {menuOpen && (
            <div
              role="menu"
              aria-label="Account"
              className="absolute right-0 mt-2 w-56 rounded-[10px] border border-line-200 bg-surface p-1 shadow-lg"
            >
              <div className="border-b border-line-200 px-3 py-2">
                <p className="text-sm font-medium">{user?.displayName}</p>
                <p className="text-xs capitalize text-ink-500">
                  Role: {user ? (ROLE_LABELS[user.role] ?? user.role) : ''}
                </p>
              </div>
              <button
                type="button"
                role="menuitem"
                autoFocus
                onClick={() => void handleSignOut()}
                className="mt-1 flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-sm hover:bg-canvas"
              >
                <LogOut className="size-4" aria-hidden="true" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
