// All values are read from Vite env vars (see .env.example).
// Nothing secret lives in this file or anywhere else in the frontend bundle.

export const config = {
  azure: {
    clientId: import.meta.env.VITE_AZURE_CLIENT_ID as string,
    tenantId: import.meta.env.VITE_AZURE_TENANT_ID as string,
    redirectUri: (import.meta.env.VITE_AZURE_REDIRECT_URI as string) || window.location.origin
  },
  powerbi: {
    workspaceId: import.meta.env.VITE_PBI_WORKSPACE_ID as string,
    reportId: import.meta.env.VITE_PBI_REPORT_ID as string,
    // Delegated scope used for the "User Owns Data" embed model.
    scope: "https://analysis.windows.net/powerbi/api/.default"
  },
  app: {
    name: "GreenMart Analytics Portal",
    // Allow-list of emails permitted to sign in. Defaults to the GreenMart
    // owner account below; override/extend via VITE_AUTHORIZED_OWNERS
    // (comma-separated) in your .env file.
    authorizedOwners: (
      (import.meta.env.VITE_AUTHORIZED_OWNERS as string) || "fathimafazlina007@gmail.com"
    )
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)
  }
};

export const reportPages = [
  { key: "executive", label: "Executive Overview", pageName: "ReportSection_ExecutiveOverview", description: "Company-wide KPIs, monthly trend, category and payment mix." },
  { key: "sales", label: "Sales Analytics", pageName: "ReportSection_SalesProductAnalytics", description: "Brand, product and category performance." },
  { key: "customers", label: "Customer Analytics", pageName: "ReportSection_CustomerAnalytics", description: "Demographics, city and membership breakdowns." },
  { key: "inventory", label: "Inventory Analytics", pageName: "ReportSection_InventoryStorePerformance", description: "Stock levels, warehouse distribution, branch performance." }
];
