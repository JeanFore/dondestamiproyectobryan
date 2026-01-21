import { BrowserRouter, useLocation } from 'react-router-dom'
import { useEffect } from 'react';
import AppRoutes from '@/app/layout/routes'
import '@/styles/index.css'
import './styles/dashboard.css';
import { LoaderProvider, useLoader } from '@/context/LoaderContext';
import TradingLoader from '@/components/ui/TradingLoader';

function RouteLoader() {
  const { pathname } = useLocation();
  const { startLoading, stopLoading } = useLoader();

  useEffect(() => {
    // Trigger loader on route change
    const key = `route-${pathname}`;
    console.log('[RouteLoader] Starting:', key);
    startLoading(key);

    // Smooth transition delay
    const timer = setTimeout(() => {
      console.log('[RouteLoader] Stopping:', key);
      stopLoading(key);
    }, 800);

    return () => {
      // No cleanup needed for timeout as discussed
    };
  }, [pathname, startLoading, stopLoading]);

  return null;
}

export default function App() {
  return (
    <LoaderProvider>
      <TradingLoader />
      <BrowserRouter>
        <RouteLoader />
        <AppRoutes />
      </BrowserRouter>
    </LoaderProvider>
  )
}
