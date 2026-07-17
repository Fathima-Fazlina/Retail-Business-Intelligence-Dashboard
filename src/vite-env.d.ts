/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AZURE_CLIENT_ID: string;
  readonly VITE_AZURE_TENANT_ID: string;
  readonly VITE_AZURE_REDIRECT_URI: string;
  readonly VITE_PBI_WORKSPACE_ID: string;
  readonly VITE_PBI_REPORT_ID: string;
  readonly VITE_AUTHORIZED_OWNERS: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
