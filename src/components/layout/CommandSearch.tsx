import { useId, useState } from 'react';
import type { KeyboardEvent, ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Search } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { useDialog } from '@/hooks/useDialog';
import { getVisibleNav } from '@/utils/navigation';

/** Ctrl/⌘ K page search: the sidebar's own links, filtered as you type (guide §10.3). */
export function CommandSearch({ open, onClose }: { open: boolean; onClose: () => void }): ReactElement {
  const ref = useDialog(open);
  return (
    <dialog
      ref={ref}
      className="dash-command-dialog"
      aria-label="Search pages"
      onClose={() => open && onClose()}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      {open && <CommandSearchBody onClose={onClose} />}
    </dialog>
  );
}

function CommandSearchBody({ onClose }: { onClose: () => void }): ReactElement {
  const { user } = useAuth();
  const navigate = useNavigate();
  const listId = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const needle = query.trim().toLowerCase();
  const results = getVisibleNav(user)
    .flatMap((g) => g.items)
    .filter((item) => !needle || `${item.label} ${item.group}`.toLowerCase().includes(needle));
  const current = Math.min(active, Math.max(results.length - 1, 0));

  const go = (href: string) => {
    onClose();
    navigate(href);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((current + 1) % Math.max(results.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((current - 1 + results.length) % Math.max(results.length, 1));
    } else if (e.key === 'Enter' && results[current]) {
      e.preventDefault();
      go(results[current].href);
    }
  };

  return (
    <>
      <div className="dash-command-search">
        <Search size={18} aria-hidden="true" />
        <input
          autoFocus
          type="text"
          role="combobox"
          aria-label="Search pages"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={results[current] ? `${listId}-${current}` : undefined}
          placeholder="Search pages"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
        />
        <kbd>Esc</kbd>
      </div>
      <div className="dash-command-results" id={listId} role="listbox" aria-label="Pages">
        {results.length === 0 ? (
          <p className="dash-command-empty">No page matches “{query.trim()}”.</p>
        ) : (
          results.map((item, i) => (
            <button
              key={item.href}
              id={`${listId}-${i}`}
              type="button"
              role="option"
              tabIndex={-1}
              aria-selected={i === current}
              onMouseMove={() => setActive(i)}
              onClick={() => go(item.href)}
            >
              <item.icon size={18} aria-hidden="true" />
              <span>
                {item.label}
                <small>{item.group}</small>
              </span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          ))
        )}
      </div>
      <div className="dash-command-foot">
        <span>Pages available to your account</span>
        <span>
          <kbd>↑</kbd> <kbd>↓</kbd> to move · <kbd>Enter</kbd> to open
        </span>
      </div>
    </>
  );
}
