import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Server, 
  BarChart3, 
  Key, 
  Settings, 
  ChevronLeft,
  Zap
} from 'lucide-react';
import { useSidebar, useTheme } from '@/hooks';
import { cn } from '@/utils';
import Button from '@/components/ui/Button';

const navItems = [
  {
    path: '/sites',
    label: '站点管理',
    icon: Server,
  },
  {
    path: '/analytics',
    label: '数据分析',
    icon: BarChart3,
  },
  {
    path: '/keys',
    label: 'API 密钥',
    icon: Key,
  },
  {
    path: '/settings',
    label: '系统设置',
    icon: Settings,
  },
];

const Sidebar: React.FC = () => {
  const { collapsed, toggle } = useSidebar();
  const { theme } = useTheme();

  return (
    <div className={cn(
      'fixed left-0 top-0 h-full bg-card border-r border-border transition-all duration-300 z-30',
      collapsed ? 'w-16' : 'w-64'
    )}>
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">
            <Zap className="w-4 h-4" />
          </div>
          {!collapsed && (
            <div>
              <h1 className="text-lg font-bold text-foreground">AI Gateway</h1>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                      'hover:bg-accent hover:text-accent-foreground',
                      isActive 
                        ? 'bg-primary text-primary-foreground' 
                        : 'text-muted-foreground',
                      collapsed && 'justify-center'
                    )
                  }
                  title={collapsed ? item.label : undefined}
                >
                  <IconComponent className="w-5 h-5 flex-shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* 折叠按钮 */}
      <div className="p-3 border-t border-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggle}
          className={cn(
            'w-full justify-start',
            collapsed && 'justify-center px-0'
          )}
          title={collapsed ? '展开侧边栏' : '折叠侧边栏'}
        >
          <ChevronLeft className={cn(
            'w-4 h-4 transition-transform',
            collapsed && 'rotate-180'
          )} />
          {!collapsed && <span className="ml-2">折叠侧边栏</span>}
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;