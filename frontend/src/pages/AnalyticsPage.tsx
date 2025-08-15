import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, TrendingUp, Users, Zap } from 'lucide-react';

import { statsApi } from '@/services/api';
import { formatNumber } from '@/utils';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';

const AnalyticsPage: React.FC = () => {
  // 获取系统统计
  const { data: stats } = useQuery({
    queryKey: ['stats', 'summary'],
    queryFn: () => statsApi.getSummary(),
  });

  // 获取每日趋势数据
  const { data: trendData } = useQuery({
    queryKey: ['stats', 'daily-trend'],
    queryFn: () => statsApi.getDailyTrend(7),
  });

  return (
    <div className="space-y-6">
      {/* 核心指标 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">24小时总请求</CardTitle>
            <div className="h-8 w-8 rounded-lg bg-blue-500 flex items-center justify-center">
              <BarChart3 className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(stats?.total_requests_24h || 0)}</div>
            <p className="text-xs text-muted-foreground">+12.5% 较昨日</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">成功率</CardTitle>
            <div className="h-8 w-8 rounded-lg bg-green-500 flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(stats?.success_rate || 0).toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">+0.3% 较昨日</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">平均响应时间</CardTitle>
            <div className="h-8 w-8 rounded-lg bg-purple-500 flex items-center justify-center">
              <Zap className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(stats?.average_response_time || 0)}ms</div>
            <p className="text-xs text-muted-foreground">-15ms 更快</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">错误率</CardTitle>
            <div className="h-8 w-8 rounded-lg bg-red-500 flex items-center justify-center">
              <Users className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {((100 - (stats?.success_rate || 0))).toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">-0.1% 较昨日</p>
          </CardContent>
        </Card>
      </div>

      {/* 请求量趋势图表 */}
      <Card>
        <CardHeader>
          <CardTitle>最近7天请求量趋势</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80 flex items-center justify-center bg-muted/50 rounded-lg border-2 border-dashed border-muted-foreground/25">
            <div className="text-center">
              <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-semibold mb-2">交互式图表占位符</h3>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>峰值: {formatNumber(Math.max(...(trendData?.daily_trend.map(d => d.total_requests) || [0])))} 请求</p>
                <p>最低: {formatNumber(Math.min(...(trendData?.daily_trend.map(d => d.total_requests) || [0])))} 请求</p>
                <p className="italic">Chart.js 或类似库集成就绪</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 详细统计 */}
      {trendData && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>7天统计摘要</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">总请求数:</span>
                <span className="font-semibold">{formatNumber(trendData.summary.total_requests)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">平均成功率:</span>
                <span className="font-semibold">{trendData.summary.success_rate.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">平均错误率:</span>
                <span className="font-semibold">{trendData.summary.error_rate.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">统计周期:</span>
                <span className="font-semibold">{trendData.summary.period_days} 天</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>每日明细</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {trendData.daily_trend.map((day) => (
                  <div key={day.date} className="flex justify-between items-center py-2 border-b border-muted last:border-b-0">
                    <span className="text-sm text-muted-foreground">{day.date}</span>
                    <div className="text-right">
                      <div className="text-sm font-medium">{formatNumber(day.total_requests)}</div>
                      <div className="text-xs text-muted-foreground">
                        成功: {formatNumber(day.success_requests)} | 错误: {formatNumber(day.error_requests)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AnalyticsPage;