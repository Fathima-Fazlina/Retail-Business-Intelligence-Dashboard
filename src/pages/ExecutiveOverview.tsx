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
  ShoppingBagIcon,
  CreditCardIcon
} from "@heroicons/react/24/outline";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar
} from "recharts";
import { useAuth } from "../context/AuthContext";
import { reportPages } from "../services/config";
import { products, monthlyTrend, paymentMix, membershipMix } from "../data/sampleData";
import { fmtCompact, downloadCsv } from "../lib/dashboardUtils";
import { ToolbarButton, Kpi, Panel, DataSourcePanel, ProgressRow, useToast, CATEGORY_COLORS, PAYMENT_COLORS } from "../components/DashboardKit";

const page = reportPages.find((p) => p.key === "executive")!;
const TIERS = ["All", "Silver", "Gold", "Platinum"] as const;
type Tier = (typeof TIERS)[number];

export default function ExecutiveOverview() {
  const { user } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const [tier, setTier] = useState<Tier>("All");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(() => new Date().toLocaleString());
  const { show, node: toastNode } = useToast();

  const tierMultiplier = useMemo(() => {
    if (tier === "All") return 1;
    const m = membershipMix.find((m) => m.tier === tier);
    return m ? m.share / 100 : 1;
  }, [tier]);

  const categoryMix = useMemo(() => {
    const totals = new Map<string, number>();
    for (const p of products) {
      totals.set(p.Category, (totals.get(p.Category) ?? 0) + p.NetSales);
    }
    return Array.from(totals.entries())
      .map(([name, value]) => ({ name, value: Math.round(value * tierMultiplier) }))
      .sort((a, b) => b.value - a.value);
  }, [tierMultiplier]);

  const trendData = useMemo(
    () => monthlyTrend.map((m) => ({ ...m, netSales: Math.round(m.netSales * tierMultiplier) })),
    [tierMultiplier]
  );

  const totalNetSales = useMemo(() => trendData.reduce((s, r) => s + r.netSales, 0), [trendData]);
  const totalProfit = useMemo(
    () => Math.round(products.reduce((s, p) => s + p.Profit, 0) * tierMultiplier * 4.6),
    [tierMultiplier]
  );
  const totalUnits = useMemo(
    () => Math.round(products.reduce((s, p) => s + p.UnitsSold, 0) * tierMultiplier),
    [tierMultiplier]
  );
  const latestMonth = trendData[trendData.length - 1];
  const prevMonth = trendData[trendData.length - 2];
  const momChange = prevMonth ? ((latestMonth.netSales - prevMonth.netSales) / prevMonth.netSales) * 100 : 0;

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
    downloadCsv("greenmart-executive-overview.csv", [["Month", "Net Sales"], ...trendData.map((r) => [r.month, r.netSales])]);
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
        <ToolbarButton icon={XCircleIcon} label="Reset filters" onClick={() => setTier("All")} />
        <ToolbarButton icon={ArrowsPointingOutIcon} label="Fullscreen" onClick={handleFullscreen} />
        <ToolbarButton icon={PrinterIcon} label="Print" onClick={() => window.print()} />
        <ToolbarButton icon={ArrowDownTrayIcon} label="Export CSV" onClick={handleExport} />
        <ToolbarButton icon={ShareIcon} label="Share" onClick={handleShare} />

        <div className="ml-auto flex items-center gap-1.5 bg-panel-light dark:bg-panel-dark border border-slate-200 dark:border-white/10 rounded-lg p-1">
          {TIERS.map((t) => (
            <button
              key={t}
              onClick={() => setTier(t)}
              className={`text-xs px-2.5 py-1.5 rounded-md transition-colors ${
                tier === t ? "bg-primary text-white" : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 min-w-0 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Kpi icon={CurrencyRupeeIcon} tint="text-primary" label="Total net sales" value={fmtCompact(totalNetSales)} />
            <Kpi icon={ArrowTrendingUpIcon} tint="text-secondary" label="Total profit" value={fmtCompact(totalProfit)} />
            <Kpi icon={ShoppingBagIcon} tint="text-accent" label="Units sold" value={totalUnits.toLocaleString("en-IN")} />
            <Kpi
              icon={CreditCardIcon}
              tint="text-fuchsia-500"
              label={`${latestMonth.month} vs ${prevMonth?.month ?? "—"}`}
              value={`${momChange >= 0 ? "+" : ""}${momChange.toFixed(1)}%`}
            />
          </div>

          <Panel title="Monthly net sales trend">
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => fmtCompact(v)} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={60} />
                <Tooltip formatter={(v) => fmtCompact(Number(v))} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Area type="monotone" dataKey="netSales" stroke="#2563EB" strokeWidth={2.5} fill="url(#salesGradient)" activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          </Panel>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Panel title="Category mix (net sales)">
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

            <Panel title="Payment mix">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={paymentMix} layout="vertical" margin={{ left: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                  <XAxis type="number" tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="method" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={60} />
                  <Tooltip formatter={(v) => `${Number(v)}%`} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                  <Bar dataKey="share" radius={[0, 6, 6, 0]}>
                    {paymentMix.map((_, i) => (
                      <Cell key={i} fill={PAYMENT_COLORS[i % PAYMENT_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Panel>
          </div>
        </div>

        <aside className="w-full lg:w-72 shrink-0 space-y-4">
          <DataSourcePanel lastRefresh={lastRefresh} currentUser={user?.email ?? "—"} />

          <Panel title="Membership breakdown">
            <ul className="space-y-2.5">
              {membershipMix.map((m) => (
                <ProgressRow key={m.tier} label={m.tier} pct={m.share} />
              ))}
            </ul>
          </Panel>

          <Panel title="Filter summary">
            <span className="inline-block text-xs bg-slate-50 dark:bg-white/5 rounded-lg px-2 py-1.5">Membership: {tier}</span>
          </Panel>
        </aside>
      </div>

      {toastNode}
    </div>
  );
}
