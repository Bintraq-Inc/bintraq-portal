import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { AttentionRefreshContext } from '@/contexts/attentionContext';
import { AuthContext } from '@/contexts/authContext';
import { ToastProvider } from '@/contexts/ToastProvider';
import { MessagesPage } from '@/pages/MessagesPage';
import type { Permission } from '@/types/Auth.types';
import type { MessageType, PortalMessage } from '@/types/Records.types';

const NEW_FORMAT: PortalMessage = {
  id: 4,
  message_type: 'subscription',
  related_id: 1,
  phone: '+211912345678',
  content: 'New Subscription:\nPhone: +211912345678\nType: Weekly\nSector: Residential',
  created_at: '2026-12-27T00:11:38.957446+02:00',
  is_read: false,
};
const OLD_FORMAT: PortalMessage = {
  ...NEW_FORMAT,
  id: 3,
  phone: null,
  content: 'Updated Weekly subscription by +211912345678 to active',
  is_read: true,
};

let rows: PortalMessage[];
let markReadStatus: number;
let relatedStatus: number;
let requests: string[];
const refreshAttention = vi.fn();

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

beforeEach(() => {
  rows = [NEW_FORMAT, OLD_FORMAT];
  markReadStatus = 200;
  relatedStatus = 200;
  requests = [];
  refreshAttention.mockClear();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    requests.push(`${init?.method ?? 'GET'} ${url}`);
    if (url.includes('/auth/csrf/')) return json({ csrfToken: 'token' });
    if (url.includes('/mark-read/')) return json({ ...NEW_FORMAT, is_read: true }, markReadStatus);
    if (url.includes('/subscriptions/1/')) return json({ plan: 'Weekly', active: 'ended' }, relatedStatus);
    if (url.includes('page=2')) return json({ detail: 'Invalid page.' }, 404);
    return json({ count: rows.length, next: null, previous: null, results: rows });
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function show(permissions: Permission[], { type = 'subscription' as MessageType, url = '/' } = {}) {
  render(
    <MemoryRouter initialEntries={[url]}>
      <ToastProvider>
        <AuthContext
          value={{
            status: 'authenticated',
            user: null,
            sessionExpired: false,
            signIn: vi.fn(),
            signOut: vi.fn(),
            retry: vi.fn(),
            can: (p) => permissions.includes(p),
          }}
        >
          <AttentionRefreshContext value={refreshAttention}>
            <MessagesPage messageType={type} />
          </AttentionRefreshContext>
        </AuthContext>
      </ToastProvider>
    </MemoryRouter>,
  );
}

test('shows new and old message formats, including a null phone', async () => {
  show([]);
  expect(await screen.findByText(/New Subscription:/)).toBeTruthy();
  expect(screen.getByText(OLD_FORMAT.content)).toBeTruthy();
  expect(screen.getByText('—')).toBeTruthy();
});

test('records.edit alone does not show the mark-read control', async () => {
  show(['records.edit']);
  await screen.findByText(/New Subscription:/);
  expect(screen.queryByText('Mark read')).toBeNull();
});

test('marking as read reloads the list and the bell counts', async () => {
  show(['messages.mark_read']);
  fireEvent.click(await screen.findByText('Mark read'));
  expect(await screen.findByText('Message marked as read.')).toBeTruthy();
  expect(refreshAttention).toHaveBeenCalledOnce();
  await waitFor(() => expect(requests.filter((r) => r.startsWith('GET /api/v1/messages/'))).toHaveLength(2));
});

test('a 403 from mark-read explains the missing permission and keeps the message unread', async () => {
  markReadStatus = 403;
  show(['messages.mark_read']);
  fireEvent.click(await screen.findByText('Mark read'));
  expect(await screen.findByText('You do not have permission to mark messages as read.')).toBeTruthy();
  expect(refreshAttention).not.toHaveBeenCalled();
  expect(screen.getByText('Mark read')).toBeTruthy();
});

test('details show the live status, not the one in the message text', async () => {
  show([]);
  fireEvent.click(await screen.findByLabelText('View details: Subscription message #3'));
  expect(await screen.findByText('Weekly · Ended')).toBeTruthy();
});

test('details survive a deleted related record', async () => {
  relatedStatus = 404;
  show([]);
  fireEvent.click(await screen.findByLabelText('View details: Subscription message #4'));
  expect(await screen.findByText('This record has been deleted.')).toBeTruthy();
});

test('phone filter is sent without separators and with + encoded', async () => {
  show([], { url: `/?phone=${encodeURIComponent('+211 912-345 678')}` });
  await screen.findByText(/New Subscription:/);
  expect(requests[0]).toContain('phone=%2B211912345678');
});

test('application messages have their own filter value and no phone filter', async () => {
  rows = [{ ...NEW_FORMAT, message_type: 'dustbinapplication', phone: null, content: 'New application' }];
  show([], { type: 'dustbinapplication' });
  await screen.findByText('New application');
  expect(requests[0]).toContain('message_type=dustbinapplication');
  expect(screen.queryByText('Related phone')).toBeNull();
});

test('a page past the end offers the first page', async () => {
  show([], { url: '/?page=2' });
  expect(await screen.findByText('This page is past the last record')).toBeTruthy();
});
