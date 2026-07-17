import { useMemo, useRef, useState } from "react";
import {
  ArrowPathIcon,
  ArrowsPointingOutIcon,
  PrinterIcon,
  ArrowDownTrayIcon,
  XCircleIcon,
  ShareIcon,
  CubeIcon,
  ExclamationTriangleIcon,
  BuildingStorefrontIcon,
  ArchiveBoxIcon
} from "@heroicons/react/24/outline";
import { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, Cell, PieChart, Pie, Legend } from "recharts";
import { useAuth } from "../context/AuthContext";
import { reportPages } from "../services/config";
import { inventory } from "../data/sampleData";
import { downloadCsv } from "../lib/dashboardUtils";
import { ToolbarButton, Kpi, Panel, DataSourcePanel, useToast, CATEGORY_COLORS } from "../components/DashboardKit";

const page = reportPages.find((p) => p.key === "inventory")!;
const WAREHOUSES = ["All", ...Array.from(new Set(inventory.map((i) => i.Warehouse)))] as const;

export default function InventoryAnalytics() {
  const { user } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const [warehouse, setWarehouse] = useState<string>("All");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(() => new Date().toLocaleString());
  const { show, node: toastNode } = useToast();

  const filtered = useMemo(
    () => (warehouse === "All" ? inventory : inventory.filter((i) => i.Warehouse === warehouse)),
    [warehouse]
  );

  const stockChart = useMemo(
    () =>
      filtered.map((i) => ({
        name: i.ProductName.length > 20 ? i.ProductName.slice(0, 20) + "…" : i.ProductName,
        Stock: i.CurrentStock,
        Reorder: i.ReorderLevel,
        low: i.CurrentStock < i.ReorderLevel
      })),
    [filtered]
  );

  const warehouseDistribution = useMemo(() => {
    const totals = new Map<string, number>();
    for (const i of inventory) totals.set(i.Warehouse, (totals.get(i.Warehouse) ?? 0) + i.CurrentStock);
    return Array.from(totals.entries()).map(([name, value]) => ({ name: name.replace("WH-", ""), value }));
  }, []);

  const lowStockItems = useMemo(
    () => [...filtered].filter((i) => i.CurrentStock < i.ReorderLevel).sort((a, b) => a.CurrentStock - b.CurrentStock),
    [filtered]
  );

  const totalSkus = filtered.length;
  const totalUnitsInStock = filtered.reduce((s, i) => s + i.CurrentStock, 0);
  const warehouseCount = new Set(filtered.map((i) => i.Warehouse)).size;

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      setLastRefresh(new Date().toLocaleString());
      setIsRefreshing(false);
      show("Dashboard refreshed");
    }, 700);
  };

  const handleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else containerRef.current.requestFullscreen?.();
  };

  const handleExport = () => {
    downloadCsv("greenmart-inventory-analytics.csv", [
      ["Product", "Current Stock", "Reorder Level", "Warehouse"],
      ...filtered.map((i) => [i.ProductName, i.CurrentStock, i.ReorderLevel, i.Warehouse])
    ]);
    show("CSV exported");
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      show("Link copied to clipboard");
    } catch {
      show("Couldn't copy link");
    }
  };

  return (
    <div className="flex flex-col gap-3" ref={containerRef}>
      <p className="text-sm text-slate-500 dark:text-slate-400 -mt-1">{page.description}</p>

      <div className="flex flex-wrap items-center gap-2">
        <ToolbarButton icon={ArrowPathIcon} label="Refresh" onClick={handleRefresh} spinning={isRefreshing} />
        <ToolbarButton icon={XCircleIcon} label="Reset filters" onClick={() => setWarehouse("All")} />
        <ToolbarButton icon={ArrowsPointingOutIcon} label="Fullscreen" onClick={handleFullscreen} />
        <ToolbarButton icon={PrinterIcon} label="Print" onClick={() => window.print()} />
        <ToolbarButton icon={ArrowDownTrayIcon} label="Export CSV" onClick={handleExport} />
        <ToolbarButton icon={ShareIcon} label="Share" onClick={handleShare} />

        <select
          value={warehouse}
          onChange={(e) => setWarehouse(e.target.value)}
          className="ml-auto text-xs bg-panel-light dark:bg-panel-dark border border-slate-200 dark:border-white/10 rounded-lg px-2.5 py-1.5"
        >
          {WAREHOUSES.map((w) => (
            <option key={w} value={w}>
              Warehouse: {w === "All" ? "All" : w.replace("WH-", "")}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 min-w-0 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Kpi icon={CubeIcon} tint="text-primary" label="SKUs tracked" value={totalSkus.toString()} />
            <Kpi icon={ArchiveBoxIcon} tint="text-secondary" label="Units in stock" value={totalUnitsInStock.toLocaleString("en-IN")} />
            <Kpi icon={ExclamationTriangleIcon} tint="text-red-500" label="Below reorder level" value={lowStockItems.length.toString()} />
            <Kpi icon={BuildingStorefrontIcon} tint="text-accent" label="Warehouses" value={warehouseCount.toString()} />
          </div>

          <Panel title="Current stock vs. reorder level">
            <ResponsiveContainer width="100%" height={Math.max(240, stockChart.length * 42)}>
              <BarChart data={stockChart} layout="vertical" margin={{ left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={150} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="Stock" radius={[0, 6, 6, 0]}>
                  {stockChart.map((row, i) => (
                    <Cell key={i} fill={row.low ? "#EF4444" : "#10B981"} />
                  ))}
                </Bar>
                <Bar dataKey="Reorder" fill="#CBD5E1" radius={[0, 6, 6, 0]} barSize={6} />
              </BarChart>
            </ResponsiveContainer>
            <p className="text-xs text-slate-400 mt-2">
              <span className="inline-block h-2 w-2 rounded-full bg-red-500 mr-1 align-middle" /> below reorder level
              <span className="inline-block h-2 w-2 rounded-full bg-secondary ml-3 mr-1 align-middle" /> healthy stock
              <span className="inline-block h-2 w-2 rounded-full bg-slate-300 ml-3 mr-1 align-middle" /> reorder threshold
            </p>
          </Panel>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Panel title="Stock distribution by warehouse">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={warehouseDistribution} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                    {warehouseDistribution.map((_, i) => (
                      <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => Number(v).toLocaleString("en-IN")} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                  <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </Panel>

            <Panel title="Low-stock alerts">
              {lowStockItems.length === 0 ? (
                <p className="text-sm text-slate-400 py-8 text-center">No items below reorder level 🎉</p>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-white/10 max-h-60 overflow-y-auto">
                  {lowStockItems.map((i) => (
                    <li key={i.ProductID} className="py-2 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-medium">{i.ProductName}</p>
                        <p className="text-slate-400">{i.Warehouse.replace("WH-", "")}</p>
                      </div>
                      <span className="font-semibold text-red-500">
                        {i.CurrentStock} / {i.ReorderLevel}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </div>

        <aside className="w-full lg:w-72 shrink-0 space-y-4">
          <DataSourcePanel lastRefresh={lastRefresh} currentUser={user?.email ?? "—"} />
          <Panel title="Filter summary">
            <span className="inline-block text-xs bg-slate-50 dark:bg-white/5 rounded-lg px-2 py-1.5">
              Warehouse: {warehouse === "All" ? "All" : warehouse.replace("WH-", "")}
            </span>
          </Panel>
        </aside>
      </div>

      {toastNode}
    </div>
  );
}
