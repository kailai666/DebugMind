/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the Python diagnostic backend, e.g. http://localhost:8000.
   *  Leave unset to run the frontend in mock-data mode. */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
