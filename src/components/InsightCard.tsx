import { motion } from "framer-motion";
import { ArrowTrendingUpIcon, ExclamationTriangleIcon, LightBulbIcon } from "@heroicons/react/24/outline";
import type { InsightCardData } from "../types";

const toneStyles: Record<InsightCardData["tone"], { border: string; icon: React.ComponentType<{ className?: string }>; iconColor: string }> = {
  positive: { border: "border-l-secondary", icon: ArrowTrendingUpIcon, iconColor: "text-secondary" },
  warning: { border: "border-l-accent", icon: ExclamationTriangleIcon, iconColor: "text-accent" },
  neutral: { border: "border-l-primary", icon: LightBulbIcon, iconColor: "text-primary" }
};

export default function InsightCard({ data, index }: { data: InsightCardData; index: number }) {
  const style = toneStyles[data.tone];
  const Icon = style.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`bg-panel-light dark:bg-panel-dark rounded-xl2 border border-slate-200 dark:border-white/10 border-l-4 ${style.border} shadow-soft p-4`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <Icon className={`h-5 w-5 ${style.iconColor}`} />
          <h3 className="text-sm font-semibold">{data.title}</h3>
        </div>
        {data.metric && <span className="text-sm font-display font-bold tabular-nums shrink-0">{data.metric}</span>}
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">{data.summary}</p>
    </motion.div>
  );
}
