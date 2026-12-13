/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Non-secret API base URL. Defaults to /api/v1 (same-site, session auth). */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
