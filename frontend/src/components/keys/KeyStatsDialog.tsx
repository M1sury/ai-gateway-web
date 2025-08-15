import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, TrendingUp, AlertCircle, Calendar } from 'lucide-react';

import { keysApi } from '@/services/api';
import { formatNumber, formatDate } from '@/utils';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
} from '@/components/ui/Dialog';
import { Card, CardContent } from '@/components/ui/Card';

interface KeyStatsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  keyId: number;
}

const KeyStatsDialog: React.FC<KeyStatsDialogProps> = ({ open, onOpenChange, keyId }) => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['keys', keyId, 'stats'],
    queryFn: () => keysApi.getStats(keyId),
    enabled: open,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5" />
            <span>密钥使用统计</span>
          </DialogTitle>
        </DialogHeader>

        <DialogBody className="space-y-6">
          {isLoading ? (
            <div className="text-center py-6">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-sm text-muted-foreground mt-2">加载统计数据中...</p>
            </div>
          ) : stats ? (
            <>
              {/* 密钥基本信息 */}
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">密钥名称:</span>
                      <span className="font-medium">{stats.key.user_label}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">密钥ID:</span>
                      <span className="font-mono text-sm">{stats.key.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">今日使用量:</span>
                      <span className="font-semibold text-lg">{formatNumber(stats.key.usage_count_daily)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">总使用量:</span>
                      <span className="font-semibold">{formatNumber(stats.key.usage_count_total)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 关键指标 */}
              <div className="grid gap-4 md:grid-cols-3">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="h-8 w-8 text-green-500" />
                      <div>
                        <p className="text-2xl font-bold">{formatNumber(stats.total_requests)}</p>
                        <p className="text-xs text-muted-foreground">今日总请求</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-2">
                      <AlertCircle className="h-8 w-8 text-red-500" />
                      <div>
                        <p className="text-2xl font-bold">{formatNumber(stats.error_requests)}</p>
                        <p className="text-xs text-muted-foreground">错误请求</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-2">
                      <BarChart3 className="h-8 w-8 text-yellow-500" />
                      <div>
                        <p className="text-2xl font-bold">{stats.error_rate_24h.toFixed(1)}%</p>
                        <p className="text-xs text-muted-foreground">错误率</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* 每日统计历史 */}
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-5 w-5 text-muted-foreground" />
                      <h3 className="text-lg font-semibold">每日使用量历史</h3>
                    </div>
                    
                    {stats.daily_stats && stats.daily_stats.length > 0 ? (
                      <div className="space-y-2">
                        {stats.daily_stats.map((day) => (
                          <div key={day.date} className="flex justify-between items-center py-2 border-b border-muted last:border-b-0">
                            <span className="text-sm text-muted-foreground">{formatDate(day.date, 'MM-dd')}</span>
                            <div className="flex items-center space-x-4">
                              <span className="text-sm font-medium">{formatNumber(day.count)} 请求</span>
                              <div className="w-20 bg-muted rounded-full h-2">
                                <div 
                                  className="bg-primary h-2 rounded-full" 
                                  style={{ 
                                    width: `${Math.min((day.count / Math.max(...stats.daily_stats.map(d => d.count))) * 100, 100)}%` 
                                  }}
                                ></div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center text-muted-foreground py-4">暂无历史数据</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* 使用提示 */}
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="flex items-start space-x-2">
                  <div className="text-blue-600 dark:text-blue-400 mt-0.5">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200">统计说明</h4>
                    <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                      统计数据每小时更新一次。错误率过高可能表明API密钥配置有问题或目标服务不稳定。
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-6 text-muted-foreground">
              无法加载统计数据
            </div>
          )}
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
};

export default KeyStatsDialog;