import { createContext } from 'react';

/** Reloads the bell counts. Call after a change that can create or clear open work. */
export const AttentionRefreshContext = createContext<() => void>(() => {});
