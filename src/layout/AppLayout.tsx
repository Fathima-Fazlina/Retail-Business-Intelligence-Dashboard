import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

const titleMap: Record<string, string> = {
  "/": "Dashboard",
  "/executive-overview": "Executive Overview",
  "/sales-analytics": "Sales Analytics",
  "/customer-analytics": "Customer Analytics",
  "/inventory-analytics": "Inventory Analytics",
  "/ai-insights": "AI Business Insights",
  "/reports": "Reports",
  "/settings": "Settings"
};

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const title = titleMap[location.pathname] ?? "GreenMart Analytics Portal";

  return (
    <div className="h-screen flex overflow-hidden bg-surface-light dark:bg-surface-dark text-slate-900 dark:text-slate-100">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title={title} onOpenMobileSidebar={() => setMobileOpen(true)} />
        <main className="flex-1 min-h-0 overflow-y-auto p-3 md:p-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
