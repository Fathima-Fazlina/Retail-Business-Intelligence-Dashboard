import { useAuth } from "../context/AuthContext";
import { config } from "../services/config";
import type { ConnectionStatus } from "../types";

interface Props {
  status: ConnectionStatus;
  activeFilters: string[];
}

export default function RightPanel({ status, activeFilters }: Props) {
  const { user } = useAuth();

  const rows: Array<[string, string]> = [
    ["Workspace", config.powerbi.workspaceId || "Not configured"],
    ["Dataset", status.dataset],
    ["Last refresh", status.lastRefresh],
    ["Current user", user?.email ?? "—"]
  ];

  const statusColor =
    status.state === "connected" ? "bg-secondary" : status.state === "connecting" ? "bg-accent" : "bg-red-500";

  return (
    <aside className="w-full lg:w-72 shrink-0 space-y-4">
      <div className="bg-panel-light dark:bg-panel-dark rounded-xl2 border border-slate-200 dark:border-white/10 shadow-soft p-4">
        <h3 className="text-sm font-semibold mb-3">Report information</h3>
        <dl className="space-y-2.5 text-xs">
          {rows.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">{k}</dt>
              <dd className="font-medium truncate max-w-[9rem]" title={v}>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-white/10">
          <span className={`h-2 w-2 rounded-full ${statusColor}`} />
          <span className="text-xs capitalize">{status.state}</span>
        </div>
      </div>

      <div className="bg-panel-light dark:bg-panel-dark rounded-xl2 border border-slate-200 dark:border-white/10 shadow-soft p-4">
        <h3 className="text-sm font-semibold mb-3">Filter summary</h3>
        {activeFilters.length === 0 ? (
          <p className="text-xs text-slate-400">No filters applied — showing all data.</p>
        ) : (
          <ul className="space-y-1.5">
            {activeFilters.map((f) => (
              <li key={f} className="text-xs bg-slate-50 dark:bg-white/5 rounded-lg px-2 py-1.5">{f}</li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
