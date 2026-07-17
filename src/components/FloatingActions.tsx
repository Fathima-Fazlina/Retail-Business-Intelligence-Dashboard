import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  PlusIcon,
  ArrowPathIcon,
  XCircleIcon,
  ArrowDownTrayIcon,
  EnvelopeIcon,
  ShareIcon
} from "@heroicons/react/24/outline";

interface Props {
  onRefresh: () => void;
  onResetFilters: () => void;
  onDownload: () => void;
  onEmail: () => void;
  onShare: () => void;
}

const actions = [
  { key: "refresh", label: "Refresh data", icon: ArrowPathIcon },
  { key: "reset", label: "Reset dashboard", icon: XCircleIcon },
  { key: "download", label: "Download report", icon: ArrowDownTrayIcon },
  { key: "email", label: "Email report", icon: EnvelopeIcon },
  { key: "share", label: "Share report", icon: ShareIcon }
] as const;

export default function FloatingActions({ onRefresh, onResetFilters, onDownload, onEmail, onShare }: Props) {
  const [open, setOpen] = useState(false);

  const handlers: Record<(typeof actions)[number]["key"], () => void> = {
    refresh: onRefresh,
    reset: onResetFilters,
    download: onDownload,
    email: onEmail,
    share: onShare
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open &&
          actions.map((action, i) => (
            <motion.button
              key={action.key}
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.8 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => { handlers[action.key](); setOpen(false); }}
              title={action.label}
              className="h-11 w-11 rounded-full bg-white dark:bg-panel-dark border border-slate-200 dark:border-white/10 shadow-glass flex items-center justify-center hover:scale-105 transition-transform"
            >
              <action.icon className="h-5 w-5 text-primary" />
            </motion.button>
          ))}
      </AnimatePresence>

      <motion.button
        onClick={() => setOpen((o) => !o)}
        animate={{ rotate: open ? 45 : 0 }}
        className="h-14 w-14 rounded-full bg-primary text-white shadow-glass flex items-center justify-center"
      >
        <PlusIcon className="h-6 w-6" />
      </motion.button>
    </div>
  );
}
