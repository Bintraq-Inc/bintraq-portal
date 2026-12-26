import { useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Clock, LogOut, X } from 'lucide-react';

import { AttentionDialog } from '@/components/layout/AttentionDialog';
import { CommandSearch } from '@/components/layout/CommandSearch';
import { SidebarNav } from '@/components/layout/SidebarNav';
import { ThemeSwitch, TopBar } from '@/components/layout/TopBar';
import { AttentionRefreshContext } from '@/contexts/attentionContext';
import { useAttention } from '@/hooks/useAttention';
import { useAuth } from '@/hooks/useAuth';
import { useDialog } from '@/hooks/useDialog';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useToast } from '@/hooks/useToast';
import { initials, JUBA_TIME_ZONE } from '@/utils/formatters';
import { getRoleHomePage, ROLE_LABELS } from '@/utils/roleRouting';

const SIDEBAR_KEY = 'bintraq_sidebar';

function Brand(): ReactElement {
  const { user } = useAuth();
  return (
    <Link className="dash-brand" to={user ? getRoleHomePage(user.role) : '/'}>
      <img src="/bintraq-logo.png" width={146} height={41} alt="Bintraq home" />
    </Link>
  );
}

function SidebarBottom(): ReactElement {
  const { user, signOut } = useAuth();
  const { notify } = useToast();
  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {
      notify('error', 'Sign-out could not be confirmed by the server. You have been signed out on this device.');
    }
  };
  return (
    <div className="dash-sidebar-bottom">
      <div className="dash-sidebar-person" title={user?.displayName}>
        <span className="dash-avatar" aria-hidden="true">
          {initials(user?.displayName)}
        </span>
        <span>
          <strong>{user?.displayName}</strong>
          <small>{user ? (ROLE_LABELS[user.role] ?? user.role) : ''}</small>
        </span>
      </div>
      <button
        type="button"
        className="dash-signout"
        aria-label="Sign out"
        title="Sign out"
        onClick={() => void handleSignOut()}
      >
        <LogOut size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }): ReactElement {
  const ref = useDialog(open);
  return (
    <dialog
      ref={ref}
      className="dash-mobile-drawer"
      aria-label="Navigation"
      onClose={() => open && onClose()}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      {open && (
        <>
          <div className="dash-drawer-top">
            <Brand />
            <button
              type="button"
              className="dash-icon-button dash-drawer-close"
              aria-label="Close navigation"
              autoFocus
              onClick={onClose}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <SidebarNav onNavigate={onClose} />
          <div className="dash-switches">
            <ThemeSwitch />
          </div>
          <SidebarBottom />
        </>
      )}
    </dialog>
  );
}

/** Dashboard frame (guide §4–§7): sidebar, floating top bar, content, floating footer, dialogs. */
export function AdminShell(): ReactElement {
  const isDrawerSize = useMediaQuery('(max-width: 1000px)');
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(SIDEBAR_KEY) === 'narrow');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [attentionOpen, setAttentionOpen] = useState(false);
  const attention = useAttention();
  const mainRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    mainRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname]);

  // Ctrl/⌘ K opens the page search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const setSidebar = (narrow: boolean) => {
    localStorage.setItem(SIDEBAR_KEY, narrow ? 'narrow' : 'wide');
    setCollapsed(narrow);
  };

  return (
    <div className={`dashboard${collapsed ? ' dashboard-collapsed' : ''}`}>
      <a className="skip-link" href="#workspace-content">
        Skip to content
      </a>

      <aside className="dash-sidebar" aria-label="Sidebar">
        <Brand />
        <SidebarNav collapsed={collapsed} onExpand={() => setSidebar(false)} />
        <SidebarBottom />
        <button
          type="button"
          className="dash-collapse"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          onClick={() => setSidebar(!collapsed)}
        >
          {collapsed ? <ChevronRight size={16} aria-hidden="true" /> : <ChevronLeft size={16} aria-hidden="true" />}
        </button>
      </aside>

      <div className="dash-workspace-main">
        <TopBar
          onOpenMenu={() => setDrawerOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenAttention={() => {
            attention.refetch();
            setAttentionOpen(true);
          }}
          attentionTotal={attention.total}
        />
        <main className="dash-content" id="workspace-content" ref={mainRef} tabIndex={-1}>
          <AttentionRefreshContext value={attention.refetch}>
            <Outlet />
          </AttentionRefreshContext>
        </main>
        <footer className="dash-footer">
          <span>Bintraq · Juba, South Sudan</span>
          <span>
            <Clock size={14} aria-hidden="true" />
            Times shown in {JUBA_TIME_ZONE}
          </span>
        </footer>
      </div>

      <MobileDrawer open={drawerOpen && isDrawerSize} onClose={() => setDrawerOpen(false)} />
      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
      <AttentionDialog
        open={attentionOpen}
        items={attention.items}
        incomplete={attention.incomplete}
        onRetry={attention.refetch}
        onClose={() => setAttentionOpen(false)}
      />
    </div>
  );
}
