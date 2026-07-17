import { useState, useRef, useEffect } from "react";
import {
  Bars3Icon,
  MagnifyingGlassIcon,
  BellIcon,
  SunIcon,
  MoonIcon,
  ArrowsPointingOutIcon,
  ArrowsPointingInIcon
} from "@heroicons/react/24/outline";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

interface Props {
  title: string;
  onOpenMobileSidebar: () => void;
}

const today = new Date().toLocaleDateString(undefined, {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric"
});

export default function Navbar({ title, onOpenMobileSidebar }: Props) {
  const { user, signOut } = useAuth();
  const { mode, toggleMode } = useTheme();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <header className="h-16 shrink-0 bg-panel-light/80 dark:bg-panel-dark/80 backdrop-blur-md border-b border-slate-200 dark:border-white/10 flex items-center justify-between px-4 md:px-6 gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button onClick={onOpenMobileSidebar} className="md:hidden p-2 -ml-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5">
          <Bars3Icon className="h-5 w-5" />
        </button>
        <h2 className="font-display font-bold text-lg truncate">{title}</h2>
      </div>

      <div className="hidden lg:flex items-center flex-1 max-w-md">
        <div className="relative w-full">
          <MagnifyingGlassIcon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search dashboards, reports, products…"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
        <span className="hidden md:block text-xs text-slate-500 dark:text-slate-400 mr-1">{today}</span>

        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5"
          >
            <BellIcon className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-accent" />
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-panel-dark border border-slate-200 dark:border-white/10 rounded-xl shadow-glass p-3 text-sm z-50">
              <p className="font-medium mb-2">Notifications</p>
              <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <p>3 SKUs fell below reorder level this week.</p>
                <p>October sales exceeded forecast by 12%.</p>
                <p>Dataset refresh completed successfully.</p>
              </div>
            </div>
          )}
        </div>

        <button onClick={toggleMode} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5" title="Toggle dark mode">
          {mode === "dark" ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
        </button>

        <button onClick={toggleFullscreen} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5" title="Fullscreen">
          {isFullscreen ? <ArrowsPointingInIcon className="h-5 w-5" /> : <ArrowsPointingOutIcon className="h-5 w-5" />}
        </button>

        <div className="relative" ref={profileRef}>
          <button onClick={() => setProfileOpen((o) => !o)} className="flex items-center gap-2 pl-2">
            <div className="h-8 w-8 rounded-full bg-primary text-white font-bold text-xs flex items-center justify-center">
              {user?.initials ?? "?"}
            </div>
          </button>
          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-panel-dark border border-slate-200 dark:border-white/10 rounded-xl shadow-glass p-3 text-sm z-50">
              <p className="font-medium truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mb-3">{user?.email}</p>
              <button
                onClick={signOut}
                className="w-full text-left text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg px-2 py-1.5"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
