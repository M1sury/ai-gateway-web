import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useSidebar } from '@/hooks';

const Layout: React.FC = () => {
  const { collapsed } = useSidebar();

  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-screen">
        {/* 侧边栏 */}
        <Sidebar />
        
        {/* 主内容区域 */}
        <div className={`flex-1 flex flex-col transition-all duration-300 ${
          collapsed ? 'ml-16' : 'ml-64'
        }`}>
          {/* 顶部导航 */}
          <Header />
          
          {/* 页面内容 */}
          <main className="flex-1 overflow-auto p-6 bg-muted/50">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};

export default Layout;