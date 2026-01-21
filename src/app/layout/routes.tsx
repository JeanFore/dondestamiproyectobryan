import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './MainLayout';
import ConnectorsPage from '@/features/connectors/pages/ConnectorsPage';
import DashboardPage from '@/features/dashboardMain/pages/DashboardPage';
import AnalyticsPage from '@/features/analytics/pages/AnalyticsPage';
import PortfolioPage from '@/features/portfolio/pages/PortfolioPage';
import StrategiesPage from '@/features/strategies/pages/StrategiesPage';
import AccountsPage from '@/features/accounts/pages/AccountsPage';
import UserPage from '@/features/user/pages/UserPage';
import ExposurePage from '@/features/exposure/pages/ExposurePage';
import DeveloperLandingPage from '@/features/landing/pages/DeveloperLandingPage';
import LoginPage from '@/features/auth/pages/LoginPage';
import AuthGuard from '@/features/auth/components/AuthGuard';



function Orders() {
  return (
    <div className="p-6 space-y-4">
      <h2 className="text-xl font-semibold">Orders</h2>
      <p className="text-sm text-muted-foreground">Contenido placeholder para pruebas de scroll.</p>
      <div className="h-[1200px] rounded-xl bg-muted" />
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DeveloperLandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route element={<AuthGuard />}>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/connectors" element={<ConnectorsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/strategies" element={<StrategiesPage />} />
          <Route path="/accounts" element={<AccountsPage />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/exposure" element={<ExposurePage />} />
          <Route path="/user" element={<UserPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
