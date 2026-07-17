import { useRef, useState } from "react";
import PowerBIEmbed, { type PowerBIEmbedHandle } from "../components/PowerBIEmbed";
import Toolbar from "../components/Toolbar";
import RightPanel from "../components/RightPanel";
import FloatingActions from "../components/FloatingActions";
import type { ConnectionStatus } from "../types";
import { config } from "../services/config";

interface Props {
  pageName: string;
  description: string;
  activeFilters?: string[];
}

export default function ReportPageShell({ pageName, description, activeFilters = [] }: Props) {
  const embedRef = useRef<PowerBIEmbedHandle>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [status, setStatus] = useState<ConnectionStatus>({
    state: "connecting",
    workspace: config.powerbi.workspaceId,
    dataset: "GreenMart Retail Dataset",
    lastRefresh: "—"
  });

  const handleLoaded = () => {
    setStatus((s) => ({ ...s, state: "connected", lastRefresh: new Date().toLocaleString() }));
  };

  const withRefreshSpinner = async (fn: () => Promise<void>) => {
    setIsRefreshing(true);
    try { await fn(); } finally { setIsRefreshing(false); }
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-slate-500 dark:text-slate-400 -mt-1">{description}</p>

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 min-w-0">
          <Toolbar
            isRefreshing={isRefreshing}
            onRefresh={() => withRefreshSpinner(async () => embedRef.current?.refresh())}
            onResetFilters={() => embedRef.current?.resetFilters()}
            onFullscreen={() => embedRef.current?.fullscreen()}
            onPrint={() => embedRef.current?.print()}
            onExport={() => console.info("Wire this to the Power BI Export-To-File REST API via your backend.")}
            onShare={() => console.info("Wire this to your own share-link / permissions flow.")}
            onEmail={() => console.info("Wire this to your own email-report flow (e.g. via a backend mailer).")}
          />
          <div className="h-[70vh] bg-panel-light dark:bg-panel-dark rounded-xl2 border border-slate-200 dark:border-white/10 shadow-soft overflow-hidden">
            <PowerBIEmbed ref={embedRef} initialPageName={pageName} onLoaded={handleLoaded} />
          </div>
        </div>
        <RightPanel status={status} activeFilters={activeFilters} />
      </div>

      <FloatingActions
        onRefresh={() => withRefreshSpinner(async () => embedRef.current?.refresh())}
        onResetFilters={() => embedRef.current?.resetFilters()}
        onDownload={() => console.info("Wire this to the Power BI Export-To-File REST API via your backend.")}
        onEmail={() => console.info("Wire this to your own email-report flow.")}
        onShare={() => console.info("Wire this to your own share-link flow.")}
      />
    </div>
  );
}
