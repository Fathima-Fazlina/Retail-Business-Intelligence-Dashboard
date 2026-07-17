import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../layout/AppLayout";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import ExecutiveOverview from "../pages/ExecutiveOverview";
import SalesAnalytics from "../pages/SalesAnalytics";
import CustomerAnalytics from "../pages/CustomerAnalytics";
import InventoryAnalytics from "../pages/InventoryAnalytics";
import AIInsights from "../pages/AIInsights";
import Reports from "../pages/Reports";
import Settings from "../pages/Settings";

function RequireAuth({ children }: { children: React.ReactElement }) {
  const { isAuthenticated, isInitializing } = useAuth();
  if (isInitializing) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

function LoginRoute() {
  const { isAuthenticated, isInitializing } = useAuth();
  if (isInitializing) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <Login />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginRoute />} />
      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/executive-overview" element={<ExecutiveOverview />} />
        <Route path="/sales-analytics" element={<SalesAnalytics />} />
        <Route path="/customer-analytics" element={<CustomerAnalytics />} />
        <Route path="/inventory-analytics" element={<InventoryAnalytics />} />
        <Route path="/ai-insights" element={<AIInsights />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
