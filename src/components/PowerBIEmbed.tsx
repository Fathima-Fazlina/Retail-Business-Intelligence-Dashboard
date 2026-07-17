import { useEffect, useRef, useState, forwardRef, useImperativeHandle } from "react";
import { PowerBIEmbed as PBIEmbedBase } from "powerbi-client-react";
import { models, type Report } from "powerbi-client";
import { useAuth } from "../context/AuthContext";
import { getAccessToken, fetchReportMeta } from "../services/powerbiService";
import { config } from "../services/config";

export interface PowerBIEmbedHandle {
  refresh: () => Promise<void>;
  resetFilters: () => Promise<void>;
  setPage: (pageName: string) => Promise<void>;
  fullscreen: () => void;
  print: () => void;
}

interface Props {
  initialPageName?: string;
  onLoaded?: () => void;
}

/**
 * "User Owns Data" embed: the signed-in user's own AAD access token is
 * passed straight through as the Power BI embed token (tokenType Aad).
 * No separate embed-token backend is required for this model — but the
 * signed-in account does need Viewer/Member access to the workspace.
 */
const PowerBIEmbed = forwardRef<PowerBIEmbedHandle, Props>(function PowerBIEmbedInner(
  { initialPageName, onLoaded },
  ref
) {
  const { account } = useAuth();
  const [embedConfig, setEmbedConfig] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const reportRef = useRef<Report | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!account) return;
      try {
        const token = await getAccessToken(account);
        const meta = await fetchReportMeta(token);
        if (cancelled) return;
        setEmbedConfig({
          type: "report",
          id: meta.reportId,
          embedUrl: meta.embedUrl,
          tokenType: models.TokenType.Aad,
          accessToken: token,
          settings: {
            panes: { filters: { visible: false }, pageNavigation: { visible: false } },
            background: models.BackgroundType.Transparent
          }
        });
      } catch (err) {
        console.error(err);
        setError("Couldn't load the report. Check the Workspace ID / Report ID and workspace access.");
      }
    })();
    return () => { cancelled = true; };
  }, [account]);

  useImperativeHandle(ref, () => ({
    refresh: async () => { await reportRef.current?.refresh(); },
    resetFilters: async () => {
      const report = reportRef.current;
      if (!report) return;
      const filters = await report.getFilters();
      if (filters.length > 0) await report.removeFilters();
    },
    setPage: async (pageName: string) => { await reportRef.current?.setPage(pageName); },
    fullscreen: () => reportRef.current?.fullscreen(),
    print: () => reportRef.current?.print()
  }));

  if (error) {
    return (
      <div className="h-full w-full flex items-center justify-center text-center px-6">
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      </div>
    );
  }

  if (!embedConfig) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center gap-3">
        <div className="h-8 w-8 rounded-full border-2 border-slate-200 dark:border-slate-700 border-t-primary animate-spin" />
        <p className="text-sm text-slate-400">Connecting to Power BI…</p>
      </div>
    );
  }

  return (
    <PBIEmbedBase
      embedConfig={embedConfig}
      cssClassName="h-full w-full"
      getEmbeddedComponent={(embedObject) => {
        reportRef.current = embedObject as Report;
      }}
      eventHandlers={
        new Map([
          [
            "loaded",
            async () => {
              onLoaded?.();
              if (initialPageName) {
                try { await reportRef.current?.setPage(initialPageName); } catch { /* page name mismatch — see README */ }
              }
            }
          ],
          ["error", (event: any) => console.error("Power BI embed error:", event?.detail)]
        ])
      }
    />
  );
});

export default PowerBIEmbed;
