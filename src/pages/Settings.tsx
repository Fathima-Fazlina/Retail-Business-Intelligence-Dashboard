import { useState } from "react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

const languages = ["English", "Tamil", "Hindi"];

export default function Settings() {
  const { mode, toggleMode, density, setDensity } = useTheme();
  const { signOut, user } = useAuth();
  const [language, setLanguage] = useState(languages[0]);

  return (
    <div className="max-w-xl space-y-4">
      <div className="bg-panel-light dark:bg-panel-dark rounded-xl2 border border-slate-200 dark:border-white/10 shadow-soft p-5">
        <h3 className="text-sm font-semibold mb-4">Appearance</h3>

        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm">Dark mode</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Switch between light and dark themes</p>
          </div>
          <button
            onClick={toggleMode}
            className={`h-6 w-11 rounded-full transition-colors relative ${mode === "dark" ? "bg-primary" : "bg-slate-300"}`}
          >
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${mode === "dark" ? "translate-x-5" : "translate-x-0.5"}`} />
          </button>
        </div>

        <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-white/10 mt-2 pt-3">
          <div>
            <p className="text-sm">Compact mode</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Tighter spacing for dense layouts</p>
          </div>
          <button
            onClick={() => setDensity(density === "compact" ? "comfortable" : "compact")}
            className={`h-6 w-11 rounded-full transition-colors relative ${density === "compact" ? "bg-primary" : "bg-slate-300"}`}
          >
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${density === "compact" ? "translate-x-5" : "translate-x-0.5"}`} />
          </button>
        </div>
      </div>

      <div className="bg-panel-light dark:bg-panel-dark rounded-xl2 border border-slate-200 dark:border-white/10 shadow-soft p-5">
        <h3 className="text-sm font-semibold mb-3">Language</h3>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="w-full text-sm border border-slate-300 dark:border-white/10 dark:bg-white/5 rounded-lg px-3 py-2"
        >
          {languages.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </div>

      <div className="bg-panel-light dark:bg-panel-dark rounded-xl2 border border-slate-200 dark:border-white/10 shadow-soft p-5">
        <h3 className="text-sm font-semibold mb-3">Account</h3>
        <p className="text-sm">{user?.name}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{user?.email}</p>
        <button
          onClick={signOut}
          className="text-xs font-medium px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
