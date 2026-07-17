import { useMemo } from "react";
import InsightCard from "../components/InsightCard";
import { buildInsights } from "../services/insightsEngine";

export default function AIInsights() {
  const insights = useMemo(() => buildInsights(), []);

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Auto-generated from the latest sales, inventory and store data. Rule-based today — swap
          <code className="mx-1 px-1 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-xs">insightsEngine.ts</code>
          for a call to an LLM API to generate richer prose from the same underlying figures.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {insights.map((insight, i) => (
          <InsightCard key={insight.id} data={insight} index={i} />
        ))}
      </div>
    </div>
  );
}
