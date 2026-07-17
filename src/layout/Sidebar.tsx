import { NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Squares2X2Icon,
  ChartPieIcon,
  ShoppingBagIcon,
  UsersIcon,
  ArchiveBoxIcon,
  SparklesIcon,
  DocumentTextIcon,
  Cog6ToothIcon,
  ArrowLeftOnRectangleIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  XMarkIcon
} from "@heroicons/react/24/outline";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { to: "/", label: "Dashboard", icon: Squares2X2Icon, end: true },
  { to: "/executive-overview", label: "Executive Overview", icon: ChartPieIcon },
  { to: "/sales-analytics", label: "Sales Analytics", icon: ShoppingBagIcon },
  { to: "/customer-analytics", label: "Customer Analytics", icon: UsersIcon },
  { to: "/inventory-analytics", label: "Inventory Analytics", icon: ArchiveBoxIcon },
  { to: "/ai-insights", label: "AI Business Insights", icon: SparklesIcon },
  { to: "/reports", label: "Reports", icon: DocumentTextIcon },
  { to: "/settings", label: "Settings", icon: Cog6ToothIcon }
];

interface Props {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function Sidebar({ collapsed, onToggleCollapsed, mobileOpen, onCloseMobile }: Props) {
  const { signOut, user } = useAuth();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
      isActive
        ? "bg-white/10 text-white font-medium"
        : "text-slate-300 hover:bg-white/5 hover:text-white"
    }`;

  const content = (
    <div className="h-full flex flex-col bg-surface-dark text-white">
      <div className="h-16 flex items-center justify-between px-4 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-8 w-8 rounded-lg bg-secondary/20 flex items-center justify-center shrink-0">
            <span className="text-secondary font-display font-bold text-sm">G</span>
          </div>
          {!collapsed && <span className="font-display font-bold text-sm tracking-wide truncate">GREENMART BI</span>}
        </div>
        <button onClick={onCloseMobile} className="md:hidden p-1 text-slate-400 hover:text-white">
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={linkClass} onClick={onCloseMobile}>
            <item.icon className="h-5 w-5 shrink-0" />
            <AnimatePresence initial={false}>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  className="whitespace-nowrap overflow-hidden"
                >
                  {item.label}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10 shrink-0">
        {!collapsed && user && (
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-white/5 mb-2">
            <div className="h-8 w-8 rounded-full bg-secondary text-surface-dark font-bold text-xs flex items-center justify-center shrink-0">
              {user.initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium truncate">{user.name}</p>
              <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={signOut}
          className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
        >
          <ArrowLeftOnRectangleIcon className="h-4 w-4 shrink-0" />
          {!collapsed && "Logout"}
        </button>
        <button
          onClick={onToggleCollapsed}
          className="hidden md:flex w-full items-center gap-2 px-2 py-2 mt-1 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
        >
          {collapsed ? <ChevronDoubleRightIcon className="h-4 w-4" /> : <ChevronDoubleLeftIcon className="h-4 w-4" />}
          {!collapsed && "Collapse"}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <motion.aside
        animate={{ width: collapsed ? 76 : 256 }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className="hidden md:block shrink-0 overflow-hidden"
      >
        {content}
      </motion.aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-30 md:hidden"
              onClick={onCloseMobile}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="fixed inset-y-0 left-0 w-72 z-40 md:hidden"
            >
              {content}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
