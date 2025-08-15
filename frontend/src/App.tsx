import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';

import Layout from '@/components/layout/Layout';
import SitesPage from '@/pages/SitesPage';
import AnalyticsPage from '@/pages/AnalyticsPage';
import ApiKeysPage from '@/pages/ApiKeysPage';
import SettingsPage from '@/pages/SettingsPage';

// 创建 React Query 客户端
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="min-h-screen bg-background">
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Navigate to="/sites" replace />} />
              <Route path="sites" element={<SitesPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="keys" element={<ApiKeysPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/sites" replace />} />
          </Routes>
          
          {/* Toast 通知 */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              className: 'toast',
            }}
          />
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;