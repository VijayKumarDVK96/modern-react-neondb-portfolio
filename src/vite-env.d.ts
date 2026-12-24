/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Public Neon Auth URL for the browser. */
  readonly VITE_NEON_AUTH_URL: string
  /** Public Neon Function base URL for the browser. */
  readonly VITE_NEON_API_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
