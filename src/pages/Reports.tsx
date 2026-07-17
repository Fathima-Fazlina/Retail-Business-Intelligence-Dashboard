import { useNavigate } from "react-router-dom";
import { DocumentChartBarIcon } from "@heroicons/react/24/outline";
import { reportPages } from "../services/config";

const reportList = [
  { key: "executive", title: "Executive Dashboard", to: "/executive-overview" },
  { key: "sales", title: "Sales Dashboard", to: "/sales-analytics" },
  { key: "customers", title: "Customer Dashboard", to: "/customer-analytics" },
  { key: "inventory", title: "Inventory Dashboard", to: "/inventory-analytics" }
];

export default function Reports() {
  const navigate = useNavigate();

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-500 dark:text-slate-400">
        All reports below are pages inside the same embedded Power BI report (workspace: GreenMart Analytics).
      </p>
      <div className="bg-panel-light dark:bg-panel-dark rounded-xl2 border border-slate-200 dark:border-white/10 shadow-soft divide-y divide-slate-100 dark:divide-white/10">
        {reportList.map((r) => {
          const meta = reportPages.find((p) => p.key === r.key);
          return (
            <div key={r.key} className="flex items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <DocumentChartBarIcon className="h-5 w-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium">{r.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{meta?.description}</p>
                </div>
              </div>
              <button
                onClick={() => navigate(r.to)}
                className="text-xs font-medium px-3 py-1.5 rounded-lg bg-primary text-white hover:bg-primary-700 transition-colors shrink-0"
              >
                Open Report
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
