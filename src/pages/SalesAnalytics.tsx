import { useMemo, useRef, useState } from "react";
import {
  ArrowPathIcon,
  ArrowsPointingOutIcon,
  PrinterIcon,
  ArrowDownTrayIcon,
  XCircleIcon,
  ShareIcon,
  CurrencyRupeeIcon,
  ArrowTrendingUpIcon,
  TagIcon,
  BuildingStorefrontIcon
} from "@heroicons/react/24/outline";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  Legend
} from "recharts";
import { useAuth } from "../context/AuthContext";
import { reportPages } from "../services/config";
import { products, monthlyTrend } from "../data/sampleData";
import { fmtCompact, downloadCsv } from "../lib/dashboardUtils";
import { ToolbarButton, Kpi, Panel, DataSourcePanel, useToast, CATEGORY_COLORS } from "../components/DashboardKit";

const page = reportPages.find((p) => p.key === "sales")!;
const CATEGORIES = ["All", ...Array.from(new Set(products.map((p) => p.Category)))] as const;
const METRICS = [
  { key: "NetSales", label: "Net Sales" },
  { key: "Profit", label: "Profit" },
  { key: "UnitsSold", label: "Units Sold" }
] as const;
type MetricKey = (typeof METRICS)[number]["key"];

export default function SalesAnalytics() {
  const { user } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const [category, setCategory] = useState<string>("All");
  const [metric, setMetric] = useState<MetricKey>("NetSales");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(() => new Date().toLocaleString());
  const { show, node: toastNode } = useToast();

  const filtered = useMemo(
    () => (category === "All" ? products : products.filter((p) => p.Category === category)),
    [category]
  );

  const topProducts = useMemo(
    () =>
      [...filtered]
        .sort((a, b) => b[metric] - a[metric])
        .slice(0, 8)
        .map((p) => ({ name: p.ProductName.length > 22 ? p.ProductName.slice(0, 22) + "…" : p.ProductName, value: p[metric] })),
    [filtered, metric]
  );

  const brandPerformance = useMemo(() => {
    const totals = new Map<string, number>();
    for (const p of filtered) totals.set(p.Brand, (totals.get(p.Brand) ?? 0) + p.NetSales);
    return Array.from(totals.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [filtered]);

  const categoryMix = useMemo(() => {
    const totals = new Map<string, number>();
    for (const p of products) totals.set(p.Category, (totals.get(p.Category) ?? 0) + p.NetSales);
    return Array.from(totals.entries()).map(([name, value]) => ({ name, value }));
  }, []);

  const totalNetSales = useMemo(() => filtered.reduce((s, p) => s + p.NetSales, 0), [filtered]);
  const totalProfit = useMemo(() => filtered.reduce((s, p) => s + p.Profit, 0), [filtered]);
  const marginPct = totalNetSales > 0 ? (totalProfit / totalNetSales) * 100 : 0;
  const topBrand = brandPerformance[0]?.name ?? "—";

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
    downloadCsv("greenmart-sales-analytics.csv", [
      ["Product", "Category", "Brand", "Net Sales", "Profit", "Units Sold"],
      ...filtered.map((p) => [p.ProductName, p.Category, p.Brand, p.NetSales, p.Profit, p.UnitsSold])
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
        <ToolbarButton icon={XCircleIcon} label="Reset filters" onClick={() => { setCategory("All"); setMetric("NetSales"); }} />
        <ToolbarButton icon={ArrowsPointingOutIcon} label="Fullscreen" onClick={handleFullscreen} />
        <ToolbarButton icon={PrinterIcon} label="Print" onClick={() => window.print()} />
        <ToolbarButton icon={ArrowDownTrayIcon} label="Export CSV" onClick={handleExport} />
        <ToolbarButton icon={ShareIcon} label="Share" onClick={handleShare} />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="ml-auto text-xs bg-panel-light dark:bg-panel-dark border border-slate-200 dark:border-white/10 rounded-lg px-2.5 py-1.5"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              Category: {c}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 min-w-0 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Kpi icon={CurrencyRupeeIcon} tint="text-primary" label="Net sales" value={fmtCompact(totalNetSales)} />
            <Kpi icon={ArrowTrendingUpIcon} tint="text-secondary" label="Profit" value={fmtCompact(totalProfit)} />
            <Kpi icon={TagIcon} tint="text-accent" label="Margin" value={`${marginPct.toFixed(1)}%`} />
            <Kpi icon={BuildingStorefrontIcon} tint="text-fuchsia-500" label="Top brand" value={topBrand} />
          </div>

          <Panel title="Monthly net sales trend">
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={monthlyTrend}>
                <defs>
                  <linearGradient id="salesTrendGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => fmtCompact(v)} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={60} />
                <Tooltip formatter={(v) => fmtCompact(Number(v))} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Area type="monotone" dataKey="netSales" stroke="#10B981" strokeWidth={2.5} fill="url(#salesTrendGradient)" activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          </Panel>

          <Panel title={`Top products by ${METRICS.find((m) => m.key === metric)?.label.toLowerCase()}`}>
            <div className="flex items-center gap-1.5 mb-3">
              {METRICS.map((m) => (
                <button
                  key={m.key}
                  onClick={() => setMetric(m.key)}
                  className={`text-xs px-2.5 py-1 rounded-md border transition-colors ${
                    metric === m.key
                      ? "bg-primary text-white border-primary"
                      : "border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topProducts} layout="vertical" margin={{ left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" tickFormatter={(v) => (metric === "UnitsSold" ? v.toLocaleString("en-IN") : fmtCompact(v))} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={140} />
                <Tooltip formatter={(v) => (metric === "UnitsSold" ? Number(v).toLocaleString("en-IN") : fmtCompact(Number(v)))} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {topProducts.map((_, i) => (
                    <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Panel>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Panel title="Brand performance (net sales)">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={brandPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} interval={0} angle={-25} textAnchor="end" height={55} />
                  <YAxis tickFormatter={(v) => fmtCompact(v)} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={55} />
                  <Tooltip formatter={(v) => fmtCompact(Number(v))} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {brandPerformance.map((_, i) => (
                      <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Panel>

            <Panel title="Category mix (all categories)">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={categoryMix} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                    {categoryMix.map((_, i) => (
                      <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => fmtCompact(Number(v))} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                  <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </Panel>
          </div>
        </div>

        <aside className="w-full lg:w-72 shrink-0 space-y-4">
          <DataSourcePanel lastRefresh={lastRefresh} currentUser={user?.email ?? "—"} />
          <Panel title="Filter summary">
            <span className="inline-block text-xs bg-slate-50 dark:bg-white/5 rounded-lg px-2 py-1.5">Category: {category}</span>
          </Panel>
        </aside>
      </div>

      {toastNode}
    </div>
  );
}
