import { useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { X } from 'lucide-react';

import { SidebarNav } from '@/components/layout/SidebarNav';
import { TopBar } from '@/components/layout/TopBar';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { JUBA_TIME_ZONE } from '@/utils/formatters';

const COLLAPSE_KEY = 'bintraq-sidebar-collapsed';

function Brand({ showLabel }: { showLabel: boolean }): ReactElement {
  return (
    <div className={`flex h-16 items-center gap-3 border-b border-white/10 px-4 ${showLabel ? '' : 'justify-center'}`}>
      <span aria-hidden="true" className="size-10 shrink-0 overflow-hidden rounded-md bg-white">
        <img src="/bintraq-logo.png" alt="" className="h-full w-auto max-w-none" />
      </span>
      {showLabel && <span className="text-lg font-semibold text-white">Bintraq</span>}
    </div>
  );
}

function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }): ReactElement {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label="Navigation menu"
      onClose={() => open && onClose()}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 h-full max-h-none w-[280px] max-w-[85vw] bg-ink-950 p-0 text-white"
    >
      {open && (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between pr-2">
            <Brand showLabel />
            <button
              type="button"
              autoFocus
              aria-label="Close navigation menu"
              onClick={onClose}
              className="inline-flex size-10 items-center justify-center rounded-lg text-white/80 hover:bg-white/10"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <SidebarNav showLabels onNavigate={onClose} />
        </div>
      )}
    </dialog>
  );
}

/** Shared authenticated shell: sidebar (full / rail / drawer), top bar, content container. */
export function AdminShell(): ReactElement {
  const isDesktop = useMediaQuery('(min-width: 1200px)');
  const isTabletUp = useMediaQuery('(min-width: 768px)');
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  const showLabels = isDesktop && !collapsed;

  useEffect(() => {
    mainRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname]);

  const toggleSidebar = () =>
    setCollapsed((c) => {
      localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1');
      return !c;
    });

  return (
    <div className="min-h-screen bg-canvas">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2 focus:shadow-lg"
      >
        Skip to main content
      </a>

      <aside
        aria-label="Sidebar"
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col bg-ink-950 md:flex ${showLabels ? 'w-[248px]' : 'w-[72px]'}`}
      >
        <Brand showLabel={showLabels} />
        <SidebarNav showLabels={showLabels} />
      </aside>
      <MobileDrawer open={drawerOpen && !isTabletUp} onClose={() => setDrawerOpen(false)} />

      <div className={showLabels ? 'md:pl-[248px]' : 'md:pl-[72px]'}>
        <TopBar onOpenMenu={() => setDrawerOpen(true)} onToggleSidebar={toggleSidebar} sidebarCollapsed={collapsed} />
        <main
          id="main"
          ref={mainRef}
          tabIndex={-1}
          className="mx-auto max-w-[1440px] px-4 py-6 outline-none md:px-6 xl:px-8"
        >
          <Outlet />
        </main>
        <footer className="px-4 pb-6 text-xs text-ink-500 md:px-6 xl:px-8">
          Bintraq staff portal · Juba, South Sudan · Dates and times shown in {JUBA_TIME_ZONE}
        </footer>
      </div>
    </div>
  );
}
