interface Props {
  label: string;
  value: string;
  hint?: string;
}

export default function KpiCard({ label, value, hint }: Props) {
  return (
    <div className="bg-panel-light dark:bg-panel-dark rounded-xl2 border border-slate-200 dark:border-white/10 shadow-soft p-4">
      <p className="text-2xl font-display font-extrabold tabular-nums">{value}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{label}</p>
      {hint && <p className="text-[11px] text-secondary mt-1">{hint}</p>}
    </div>
  );
}
