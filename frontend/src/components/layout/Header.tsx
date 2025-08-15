import React from 'react';
import { useLocation } from 'react-router-dom';
import { Sun, Moon, Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { useTheme, useOnline } from '@/hooks';
import { cn } from '@/utils';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';

const pageNames = {
  '/sites': '站点管理',
  '/analytics': '数据分析',
  '/keys': 'API 密钥管理',
  '/settings': '系统设置',
};

const Header: React.FC = () => {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const isOnline = useOnline();

  const currentPageName = pageNames[location.pathname as keyof typeof pageNames] || 'AI Gateway';

  return (
    <header className="h-16 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center justify-between h-full px-6">
        {/* 页面标题 */}
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-semibold text-foreground">
            {currentPageName}
          </h1>
        </div>

        {/* 右侧工具栏 */}
        <div className="flex items-center space-x-4">
          {/* 网络状态指示器 */}
          <div className="flex items-center space-x-2">
            {isOnline ? (
              <Badge variant="success" className="flex items-center space-x-1">
                <Wifi className="w-3 h-3" />
                <span className="text-xs">在线</span>
              </Badge>
            ) : (
              <Badge variant="destructive" className="flex items-center space-x-1">
                <WifiOff className="w-3 h-3" />
                <span className="text-xs">离线</span>
              </Badge>
            )}
          </div>

          {/* 刷新按钮 */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => window.location.reload()}
            title="刷新页面"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>

          {/* 主题切换 */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            title={theme === 'light' ? '切换到深色模式' : '切换到浅色模式'}
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;