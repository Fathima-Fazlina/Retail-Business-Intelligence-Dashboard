# GreenMart Analytics Portal

A Power BI–powered retail Business Intelligence portal for GreenMart, built with
React + Vite + TypeScript + Tailwind CSS + Framer Motion + Microsoft MSAL +
the official `powerbi-client`.

This is a full portal, not a bare embed page: authenticated Microsoft 365
sign-in, a collapsible sidebar, a top navbar, four analytics pages backed by
one embedded Power BI report, a rule-based AI Business Insights page, a
Reports directory, and Settings (dark mode / compact mode / language).

---

## 1. Project structure

```
src/
  components/     PowerBIEmbed, Toolbar, RightPanel, FloatingActions, KpiCard, InsightCard
  context/        AuthContext (MSAL), ThemeContext (dark mode / density)
  data/           sampleData.ts — bundled demo dataset for the AI Insights page
  hooks/          (extend here as needed)
  layout/         Sidebar, Navbar, AppLayout
  pages/          Dashboard, ExecutiveOverview, SalesAnalytics, CustomerAnalytics,
                  InventoryAnalytics, AIInsights, Reports, Settings, Login,
                  ReportPageShell (shared by the four report pages)
  services/       config.ts, msalConfig.ts, powerbiService.ts, insightsEngine.ts
  routes/         Routes.tsx (auth-guarded routing)
  types/          shared TypeScript types
```

## 2. Install & run locally

```bash
npm install
cp .env.example .env      # then fill in the values below
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## 3. Azure AD (Entra ID) setup — required for login

1. **Azure Portal → Azure Active Directory → App registrations → New registration.**
   - Name: `GreenMart Analytics Portal`
   - Supported account types: Single tenant (your organization only).
   - Redirect URI: platform **Single-page application (SPA)**, value
     `http://localhost:5173` for local dev, plus your production URL later.
2. Copy the **Application (client) ID** → `VITE_AZURE_CLIENT_ID`.
3. Copy the **Directory (tenant) ID** → `VITE_AZURE_TENANT_ID`.
4. **API permissions → Add a permission → Power BI Service → Delegated
   permissions** → add `Report.Read.All` (or a narrower permission if you
   prefer). Click **Grant admin consent**.
5. **Enterprise Applications** (search for the same app name) → **Properties**
   → set **"Assignment required?"** to **Yes** → **Users and groups** → assign
   only the GreenMart owner accounts (or a security group containing them).

   This step is what actually enforces access. The `VITE_AUTHORIZED_OWNERS`
   allow-list in `.env` is a UX convenience only — anyone could bypass it by
   editing the compiled JS in devtools. Azure AD's assignment requirement is
   the real security boundary, because Azure AD itself will refuse to
   authenticate an unassigned user.
6. Each assigned owner also needs at least **Viewer** access to the Power BI
   **workspace** that contains the report (Power BI Service → workspace →
   Access), or the embed will authenticate fine but fail to load the report.

## 4. Power BI setup

1. Publish your `.pbix` to a **Power BI workspace** (Pro or Premium capacity;
   "My workspace" cannot be embedded for others).
2. Open the report in the Power BI service and copy two GUIDs from the URL:
   `.../groups/<WORKSPACE_ID>/reports/<REPORT_ID>/...`
   → `VITE_PBI_WORKSPACE_ID` and `VITE_PBI_REPORT_ID`.
3. This app uses the **"User Owns Data"** embed model
   (`src/services/powerbiService.ts` + `src/components/PowerBIEmbed.tsx`):
   the signed-in user's own Azure AD access token is passed directly to
   Power BI as the embed token. There's no separate embed-token backend to
   run — but it does mean every viewer needs their own Power BI workspace
   access (step 6 above), and it won't work for a "public" or anonymous
   audience. If you need to embed for viewers who don't have Power BI
   accounts, look into the **"App Owns Data"** model instead, which requires
   a small backend using a Power BI service principal to mint embed tokens.
4. **Page names**: the sidebar's four analytics pages call
   `report.setPage(pageName)` on the same embedded report. Update
   `reportPages` in `src/services/config.ts` with your report's actual
   internal page names. Get them once by loading the report and running, in
   the browser console:
   ```js
   // paste into devtools console while the report is on screen
   window.__lastReport?.getPages().then(p => console.log(p.map(x => x.name)));
   ```
   (or temporarily log `reportRef.current.getPages()` inside
   `PowerBIEmbed.tsx`'s `loaded` handler).

## 5. Environment variables

See `.env.example`. All are read via `import.meta.env` in
`src/services/config.ts` — nothing secret ever needs to live in this
repository or bundle, since the embed model here needs no client secret.

## 6. AI Business Insights page

`src/services/insightsEngine.ts` computes the insight cards (top/bottom
product, trend, best branch, low-stock warnings, margin, recommendation)
from `src/data/sampleData.ts`, which is shaped exactly like the columns your
`Sales.csv` / `Products.csv` / `Stores.csv` / `Inventory.csv` generator
produces. To make it live:

- Replace `sampleData.ts` with a fetch of your real CSVs (e.g. via a small
  API that reads them from blob storage or a database), or
- Replace `buildInsights()` with a call to your own backend, which can pass
  the same aggregated figures to an LLM API (Claude, OpenAI, etc.) and
  return generated prose instead of the rule-based summaries used here.

## 7. Deployment

### Vercel
```bash
npm i -g vercel
vercel
```
Add the six `VITE_*` environment variables in the Vercel project's
**Settings → Environment Variables**, then redeploy. Add the deployed URL as
a second SPA redirect URI on the Azure AD app registration.

### Render
Create a **Static Site**, build command `npm run build`, publish directory
`dist`. Add the same environment variables under **Environment**, and again
register the Render URL as a redirect URI in Azure AD.

### Azure Static Web Apps
```bash
npm i -g @azure/static-web-apps-cli
swa init
swa deploy ./dist --env production
```
Or connect the repo via the Azure Portal's Static Web Apps resource, which
sets up a GitHub Actions workflow automatically. Add the `VITE_*` variables
as **Application settings**, and add the `*.azurestaticapps.net` URL (and any
custom domain) as SPA redirect URIs in Azure AD.

> Whichever host you choose, the redirect URI configured in Azure AD must
> match the URL exactly (protocol, host, and path) or `loginPopup` will fail.

## 8. Known limitations of this scaffold

- **Export to PDF / Email report / Share report** buttons are wired up but
  log to the console — Power BI's client SDK doesn't expose a direct
  "export to PDF" call; that needs the **Export-To-File REST API**, called
  from a backend holding the same kind of AAD credentials. Same for a real
  email/share flow — those depend on your own mail service or link-sharing
  design.
- **AI Insights** are rule-based against a small bundled sample dataset, not
  a live model or your full transaction history (see §6).
- The right panel's **Filter summary** is illustrative — wiring live
  cross-filter state requires reading `report.getFilters()` /
  `page.getVisuals()` after each user interaction, which you can add to
  `PowerBIEmbed.tsx`'s event handlers.
