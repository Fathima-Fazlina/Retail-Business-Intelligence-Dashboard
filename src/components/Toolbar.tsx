import {
  ArrowPathIcon,
  ArrowsPointingOutIcon,
  PrinterIcon,
  ArrowDownTrayIcon,
  XCircleIcon,
  ShareIcon,
  EnvelopeIcon
} from "@heroicons/react/24/outline";

interface Props {
  onRefresh: () => void;
  onResetFilters: () => void;
  onFullscreen: () => void;
  onPrint: () => void;
  onExport: () => void;
  onShare: () => void;
  onEmail: () => void;
  isRefreshing?: boolean;
}

function ToolbarButton({
  icon: Icon,
  label,
  onClick,
  spinning
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  spinning?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
    >
      <Icon className={`h-4 w-4 ${spinning ? "animate-spin" : ""}`} />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

export default function Toolbar({
  onRefresh,
  onResetFilters,
  onFullscreen,
  onPrint,
  onExport,
  onShare,
  onEmail,
  isRefreshing
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-3">
      <ToolbarButton icon={ArrowPathIcon} label="Refresh" onClick={onRefresh} spinning={isRefreshing} />
      <ToolbarButton icon={XCircleIcon} label="Reset filters" onClick={onResetFilters} />
      <ToolbarButton icon={ArrowsPointingOutIcon} label="Fullscreen" onClick={onFullscreen} />
      <ToolbarButton icon={PrinterIcon} label="Print" onClick={onPrint} />
      <ToolbarButton icon={ArrowDownTrayIcon} label="Export PDF" onClick={onExport} />
      <ToolbarButton icon={ShareIcon} label="Share" onClick={onShare} />
      <ToolbarButton icon={EnvelopeIcon} label="Email" onClick={onEmail} />
    </div>
  );
}
