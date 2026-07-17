import { type ComponentType, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function ToolbarButton({
  icon: Icon,
  label,
  onClick,
  spinning
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  spinning?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors bg-panel-light dark:bg-panel-dark"
    >
      <Icon className={`h-4 w-4 ${spinning ? "animate-spin" : ""}`} />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

export function Kpi({
  icon: Icon,
  tint,
  label,
  value
}: {
  icon: ComponentType<{ className?: string }>;
  tint: string;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-panel-light dark:bg-panel-dark rounded-xl2 border border-slate-200 dark:border-white/10 shadow-soft p-4">
      <Icon className={`h-5 w-5 ${tint} mb-2`} />
      <p className="text-xl font-display font-extrabold tabular-nums">{value}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{label}</p>
    </div>
  );
}

export function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-panel-light dark:bg-panel-dark rounded-xl2 border border-slate-200 dark:border-white/10 shadow-soft p-4">
      <h3 className="text-sm font-semibold mb-3">{title}</h3>
      {children}
    </div>
  );
}

export function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-slate-500 dark:text-slate-400">{k}</dt>
      <dd className="font-medium truncate max-w-[9rem]" title={v}>
        {v}
      </dd>
    </div>
  );
}

export function ProgressRow({ label, pct }: { label: string; pct: number }) {
  return (
    <li>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="font-medium">{label}</span>
        <span className="text-slate-500 dark:text-slate-400">{pct.toFixed(0)}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
        <motion.div
          className="h-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
          transition={{ duration: 0.6 }}
        />
      </div>
    </li>
  );
}

export function DataSourcePanel({ lastRefresh, currentUser }: { lastRefresh: string; currentUser: string }) {
  return (
    <Panel title="Data source">
      <dl className="space-y-2.5 text-xs">
        <Row k="Source" v="Local sample dataset" />
        <Row k="Dataset" v="GreenMart Retail Sample" />
        <Row k="Last refresh" v={lastRefresh} />
        <Row k="Current user" v={currentUser} />
      </dl>
      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-white/10">
        <span className="h-2 w-2 rounded-full bg-secondary" />
        <span className="text-xs">Rendered locally — no external API</span>
      </div>
    </Panel>
  );
}

export function useToast() {
  const [toast, setToast] = useState<string | null>(null);
  const show = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };
  const node = (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-full shadow-glass"
        >
          {toast}
        </motion.div>
      )}
    </AnimatePresence>
  );
  return { show, node };
}

export const CATEGORY_COLORS = ["#2563EB", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899", "#06B6D4", "#F97316"];
export const PAYMENT_COLORS = ["#2563EB", "#10B981", "#F59E0B", "#8B5CF6"];
