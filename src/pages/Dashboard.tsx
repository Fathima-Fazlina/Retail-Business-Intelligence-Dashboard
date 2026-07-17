import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ChartPieIcon, ShoppingBagIcon, UsersIcon, ArchiveBoxIcon, SparklesIcon } from "@heroicons/react/24/outline";
import KpiCard from "../components/KpiCard";
import { useAuth } from "../context/AuthContext";
import { stores, products, monthlyTrend } from "../data/sampleData";

const shortcuts = [
  { to: "/executive-overview", label: "Executive Overview", icon: ChartPieIcon, blurb: "Company-wide KPIs & trend" },
  { to: "/sales-analytics", label: "Sales Analytics", icon: ShoppingBagIcon, blurb: "Brand & product performance" },
  { to: "/customer-analytics", label: "Customer Analytics", icon: UsersIcon, blurb: "Demographics & membership" },
  { to: "/inventory-analytics", label: "Inventory Analytics", icon: ArchiveBoxIcon, blurb: "Stock & branch performance" },
  { to: "/ai-insights", label: "AI Business Insights", icon: SparklesIcon, blurb: "Auto-generated summary" }
];

function fmt(n: number): string {
  if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (Math.abs(n) >= 1e3) return (n / 1e3).toFixed(2) + "K";
  return n.toString();
}

export default function Dashboard() {
  const { user } = useAuth();
  const totalNetSales = stores.reduce((s, r) => s + r.NetSales, 0);
  const totalProfit = stores.reduce((s, r) => s + r.Profit, 0);
  const latestMonth = monthlyTrend[monthlyTrend.length - 1];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-xl font-bold">Welcome back{user ? `, ${user.name.split(" ")[0]}` : ""}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Here's how GreenMart is performing.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KpiCard label="Net sales (branches)" value={fmt(totalNetSales)} />
        <KpiCard label="Total profit" value={fmt(totalProfit)} />
        <KpiCard label="Products tracked" value={products.length.toString()} />
        <KpiCard label={`${latestMonth.month} net sales`} value={fmt(latestMonth.netSales)} />
      </div>

      <div>
        <h2 className="text-sm font-semibold mb-3">Jump into a report</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {shortcuts.map((s, i) => (
            <motion.div key={s.to} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link
                to={s.to}
                className="block bg-panel-light dark:bg-panel-dark rounded-xl2 border border-slate-200 dark:border-white/10 shadow-soft p-4 hover:border-primary/40 hover:shadow-glass transition-all"
              >
                <s.icon className="h-6 w-6 text-primary mb-3" />
                <p className="text-sm font-semibold">{s.label}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{s.blurb}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
