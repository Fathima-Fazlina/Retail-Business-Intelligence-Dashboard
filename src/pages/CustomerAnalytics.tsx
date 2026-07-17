import { useMemo, useRef, useState } from "react";
import {
  ArrowPathIcon,
  ArrowsPointingOutIcon,
  PrinterIcon,
  ArrowDownTrayIcon,
  XCircleIcon,
  ShareIcon,
  UserGroupIcon,
  StarIcon,
  MapPinIcon,
  CreditCardIcon
} from "@heroicons/react/24/outline";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis
} from "recharts";
import { useAuth } from "../context/AuthContext";
import { reportPages } from "../services/config";
import { stores, paymentMix, membershipMix } from "../data/sampleData";
import { fmtCompact, downloadCsv } from "../lib/dashboardUtils";
import { ToolbarButton, Kpi, Panel, DataSourcePanel, ProgressRow, useToast, PAYMENT_COLORS } from "../components/DashboardKit";

const page = reportPages.find((p) => p.key === "customers")!;
const CITIES = ["All", ...Array.from(new Set(stores.map((s) => s.City)))] as const;
const MEMBERSHIP_COLORS = ["#94A3B8", "#F59E0B", "#8B5CF6"];

export default function CustomerAnalytics() {
  const { user } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const [city, setCity] = useState<string>("All");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(() => new Date().toLocaleString());
  const { show, node: toastNode } = useToast();

  const filteredStores = useMemo(() => (city === "All" ? stores : stores.filter((s) => s.City === city)), [city]);

  const cityDistribution = useMemo(
    () =>
      [...filteredStores]
        .sort((a, b) => b.NetSales - a.NetSales)
        .map((s) => ({ name: `${s.Branch} (${s.City})`, value: s.NetSales })),
    [filteredStores]
  );

  const membershipChart = useMemo(() => membershipMix.map((m) => ({ name: m.tier, value: m.share })), []);

  // Sample dataset has no direct customer-count column, so this is estimated
  // from net sales at an illustrative average basket size for the demo.
  const estimatedCustomers = useMemo(() => Math.round(filteredStores.reduce((s, r) => s + r.NetSales, 0) / 1_450), [filteredStores]);
  const goldPlatinumShare = membershipMix.filter((m) => m.tier !== "Silver").reduce((s, m) => s + m.share, 0);
  const avgBasketValue = 1_450;
  const topCity = cityDistribution[0]?.name ?? "—";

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
    downloadCsv("greenmart-customer-analytics.csv", [
      ["Branch", "City", "Net Sales", "Profit"],
      ...filteredStores.map((s) => [s.Branch, s.City, s.NetSales, s.Profit])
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
        <ToolbarButton icon={XCircleIcon} label="Reset filters" onClick={() => setCity("All")} />
        <ToolbarButton icon={ArrowsPointingOutIcon} label="Fullscreen" onClick={handleFullscreen} />
        <ToolbarButton icon={PrinterIcon} label="Print" onClick={() => window.print()} />
        <ToolbarButton icon={ArrowDownTrayIcon} label="Export CSV" onClick={handleExport} />
        <ToolbarButton icon={ShareIcon} label="Share" onClick={handleShare} />

        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="ml-auto text-xs bg-panel-light dark:bg-panel-dark border border-slate-200 dark:border-white/10 rounded-lg px-2.5 py-1.5"
        >
          {CITIES.map((c) => (
            <option key={c} value={c}>
              City: {c}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 min-w-0 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Kpi icon={UserGroupIcon} tint="text-primary" label="Estimated customers" value={estimatedCustomers.toLocaleString("en-IN")} />
            <Kpi icon={StarIcon} tint="text-accent" label="Gold + Platinum share" value={`${goldPlatinumShare}%`} />
            <Kpi icon={CreditCardIcon} tint="text-secondary" label="Avg. basket value" value={fmtCompact(avgBasketValue)} />
            <Kpi icon={MapPinIcon} tint="text-fuchsia-500" label="Top branch" value={topCity} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Panel title="Membership tier mix">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={membershipChart} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                    {membershipChart.map((_, i) => (
                      <Cell key={i} fill={MEMBERSHIP_COLORS[i % MEMBERSHIP_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => `${Number(v)}%`} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                  <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </Panel>

            <Panel title="Preferred payment methods">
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

          <Panel title="Customer value by branch / city">
            <ResponsiveContainer width="100%" height={Math.max(220, cityDistribution.length * 34)}>
              <BarChart data={cityDistribution} layout="vertical" margin={{ left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" tickFormatter={(v) => fmtCompact(v)} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={160} />
                <Tooltip formatter={(v) => fmtCompact(Number(v))} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="value" fill="#2563EB" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Panel>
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
            <span className="inline-block text-xs bg-slate-50 dark:bg-white/5 rounded-lg px-2 py-1.5">City: {city}</span>
          </Panel>
        </aside>
      </div>

      {toastNode}
    </div>
  );
}
