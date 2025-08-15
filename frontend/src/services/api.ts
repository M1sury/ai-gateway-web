import axios, { AxiosResponse } from 'axios';
import type {
  Site,
  CreateSiteRequest,
  UpdateSiteRequest,
  UnifiedKey,
  CreateKeyRequest,
  UpdateKeyRequest,
  KeyStats,
  SystemSummary,
  DailyTrend,
  PaginatedResponse,
  ApiResponse,
} from '@/types';

// 创建 axios 实例
const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    // 可以在这里添加认证token等
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // 服务器返回错误状态码
      const errorMessage = error.response.data?.error || '请求失败';
      return Promise.reject(new Error(errorMessage));
    } else if (error.request) {
      // 请求发出但没有收到响应
      return Promise.reject(new Error('网络连接失败'));
    } else {
      // 请求配置出错
      return Promise.reject(error);
    }
  }
);

// 站点管理 API
export const sitesApi = {
  // 获取所有站点
  getAll: async (page = 1, limit = 50): Promise<PaginatedResponse<Site>> => {
    const response: AxiosResponse<{ sites: Site[]; pagination: any }> = await api.get(
      `/sites?page=${page}&limit=${limit}`
    );
    return {
      data: response.data.sites,
      pagination: response.data.pagination,
    };
  },

  // 获取单个站点
  getById: async (id: number): Promise<Site> => {
    const response: AxiosResponse<Site> = await api.get(`/sites/${id}`);
    return response.data;
  },

  // 创建新站点
  create: async (siteData: CreateSiteRequest): Promise<Site> => {
    const response: AxiosResponse<Site> = await api.post('/sites', siteData);
    return response.data;
  },

  // 更新站点
  update: async (id: number, siteData: UpdateSiteRequest): Promise<Site> => {
    const response: AxiosResponse<Site> = await api.put(`/sites/${id}`, siteData);
    return response.data;
  },

  // 删除站点
  delete: async (id: number): Promise<void> => {
    await api.delete(`/sites/${id}`);
  },

  // 手动健康检查
  healthCheck: async (id: number): Promise<void> => {
    await api.post(`/sites/${id}/health-check`);
  },
};

// API密钥管理 API
export const keysApi = {
  // 获取所有密钥
  getAll: async (page = 1, limit = 50): Promise<PaginatedResponse<UnifiedKey>> => {
    const response: AxiosResponse<{ keys: UnifiedKey[]; pagination: any }> = await api.get(
      `/keys?page=${page}&limit=${limit}`
    );
    return {
      data: response.data.keys,
      pagination: response.data.pagination,
    };
  },

  // 获取单个密钥
  getById: async (id: number): Promise<UnifiedKey> => {
    const response: AxiosResponse<UnifiedKey> = await api.get(`/keys/${id}`);
    return response.data;
  },

  // 创建新密钥
  create: async (keyData: CreateKeyRequest): Promise<UnifiedKey> => {
    const response: AxiosResponse<UnifiedKey> = await api.post('/keys', keyData);
    return response.data;
  },

  // 更新密钥
  update: async (id: number, keyData: UpdateKeyRequest): Promise<UnifiedKey> => {
    const response: AxiosResponse<UnifiedKey> = await api.put(`/keys/${id}`, keyData);
    return response.data;
  },

  // 删除密钥
  delete: async (id: number): Promise<void> => {
    await api.delete(`/keys/${id}`);
  },

  // 获取密钥统计
  getStats: async (id: number): Promise<KeyStats> => {
    const response: AxiosResponse<KeyStats> = await api.get(`/keys/${id}/stats`);
    return response.data;
  },
};

// 系统统计 API
export const statsApi = {
  // 获取系统概览统计
  getSummary: async (): Promise<SystemSummary> => {
    const response: AxiosResponse<SystemSummary> = await api.get('/stats/summary');
    return response.data;
  },

  // 获取每日趋势数据
  getDailyTrend: async (days = 7): Promise<DailyTrend> => {
    const response: AxiosResponse<DailyTrend> = await api.get(`/stats/daily-trend?days=${days}`);
    return response.data;
  },
};

// 健康检查 API
export const healthApi = {
  // 系统健康检查
  check: async (): Promise<{ status: string }> => {
    const response: AxiosResponse<{ status: string }> = await api.get('/health');
    return response.data;
  },
};

// 导出默认的 API 实例供其他用途
export default api;