// 基础响应类型
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  code?: string;
  details?: string;
}

// 分页相关类型
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

// 站点相关类型
export interface Site {
  id: number;
  name: string;
  url: string;
  api_key: string;
  health_endpoint: string;
  is_active: boolean;
  health_status: 'healthy' | 'warning' | 'error';
  response_time: number;
  created_at: string;
  updated_at: string;
  last_checked_at?: string;
}

export interface CreateSiteRequest {
  name: string;
  url: string;
  api_key: string;
  health_endpoint?: string;
}

export interface UpdateSiteRequest {
  name?: string;
  url?: string;
  api_key?: string;
  health_endpoint?: string;
  is_active?: boolean;
}

// API密钥相关类型
export interface UnifiedKey {
  id: number;
  api_key: string;
  user_label: string;
  key_type: 'production' | 'development' | 'testing' | 'mobile';
  is_enabled: boolean;
  usage_count_daily: number;
  usage_count_total: number;
  created_at: string;
  last_used_at?: string;
}

export interface CreateKeyRequest {
  user_label: string;
  key_type: 'production' | 'development' | 'testing' | 'mobile';
}

export interface UpdateKeyRequest {
  user_label?: string;
  is_enabled?: boolean;
}

export interface KeyStats {
  key: UnifiedKey;
  daily_stats: Array<{
    date: string;
    count: number;
  }>;
  error_rate_24h: number;
  total_requests: number;
  error_requests: number;
}

// 统计相关类型
export interface SystemSummary {
  total_sites: number;
  active_sites: number;
  healthy_sites: number;
  sites_with_issues: number;
  total_keys: number;
  active_keys: number;
  total_requests_24h: number;
  average_response_time: number;
  success_rate: number;
}

export interface DailyTrendData {
  date: string;
  total_requests: number;
  success_requests: number;
  error_requests: number;
}

export interface DailyTrend {
  daily_trend: DailyTrendData[];
  summary: {
    total_requests: number;
    success_rate: number;
    error_rate: number;
    period_days: number;
  };
}

// 请求日志类型
export interface RequestLog {
  id: number;
  unified_key_id: number;
  site_id: number;
  method: string;
  endpoint: string;
  status_code: number;
  response_time: number;
  error_message?: string;
  created_at: string;
}

// 主题和UI相关类型
export type Theme = 'light' | 'dark';

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

// 表单和输入类型
export interface SelectOption {
  value: string;
  label: string;
}

// 路由相关类型
export type PageKey = 'sites' | 'analytics' | 'keys' | 'settings';

// 状态管理类型
export interface AppState {
  theme: Theme;
  sidebarCollapsed: boolean;
  loading: boolean;
  error?: string;
}

// 健康检查状态
export type HealthStatus = 'healthy' | 'warning' | 'error';

// 图表数据类型
export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
}