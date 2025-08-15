import React from 'react';
import { Settings, Database, Shield, Bell } from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';

const SettingsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div>
        <h2 className="text-2xl font-bold mb-2">系统设置</h2>
        <p className="text-muted-foreground">管理 AI Gateway 的系统配置和参数</p>
      </div>

      {/* 配置选项 */}
      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
        {/* 健康检查设置 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-5 w-5" />
              <span>健康检查配置</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="check-interval">检查间隔 (分钟)</Label>
              <Input
                id="check-interval"
                type="number"
                placeholder="5"
                min="1"
                max="60"
              />
              <p className="text-xs text-muted-foreground">
                站点健康检查的频率，建议5-15分钟
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="response-timeout">响应超时 (毫秒)</Label>
              <Input
                id="response-timeout"
                type="number"
                placeholder="30000"
                min="1000"
                max="60000"
              />
              <p className="text-xs text-muted-foreground">
                健康检查请求的最大响应时间
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="retry-attempts">重试次数</Label>
              <Input
                id="retry-attempts"
                type="number"
                placeholder="3"
                min="1"
                max="10"
              />
              <p className="text-xs text-muted-foreground">
                检查失败时的重试次数
              </p>
            </div>

            <Button className="w-full">保存健康检查设置</Button>
          </CardContent>
        </Card>

        {/* API 限制设置 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5" />
              <span>API 限制配置</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="daily-limit">每日请求限制</Label>
              <Input
                id="daily-limit"
                type="number"
                placeholder="10000"
                min="100"
              />
              <p className="text-xs text-muted-foreground">
                单个API密钥的每日最大请求数
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="rate-limit">速率限制 (请求/分钟)</Label>
              <Input
                id="rate-limit"
                type="number"
                placeholder="60"
                min="1"
              />
              <p className="text-xs text-muted-foreground">
                单个API密钥的每分钟最大请求数
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="burst-limit">突发限制</Label>
              <Input
                id="burst-limit"
                type="number"
                placeholder="100"
                min="10"
              />
              <p className="text-xs text-muted-foreground">
                允许的最大突发请求数
              </p>
            </div>

            <Button className="w-full">保存API限制设置</Button>
          </CardContent>
        </Card>

        {/* 通知设置 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Bell className="h-5 w-5" />
              <span>通知配置</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="webhook-url">Webhook URL</Label>
              <Input
                id="webhook-url"
                type="url"
                placeholder="https://your-webhook.com/notify"
              />
              <p className="text-xs text-muted-foreground">
                接收系统通知的 Webhook 地址
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email-recipients">邮件接收人</Label>
              <Input
                id="email-recipients"
                placeholder="admin@example.com, ops@example.com"
              />
              <p className="text-xs text-muted-foreground">
                多个邮箱地址用逗号分隔
              </p>
            </div>

            <div className="space-y-3">
              <Label>通知类型</Label>
              <div className="space-y-2">
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded" defaultChecked />
                  <span className="text-sm">站点离线通知</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded" defaultChecked />
                  <span className="text-sm">高错误率告警</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded" />
                  <span className="text-sm">使用量异常提醒</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded" />
                  <span className="text-sm">系统性能告警</span>
                </label>
              </div>
            </div>

            <Button className="w-full">保存通知设置</Button>
          </CardContent>
        </Card>

        {/* 系统信息 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>系统信息</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">版本:</span>
                <span className="font-medium">v1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">运行时间:</span>
                <span className="font-medium">3 天 12 小时</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">数据库状态:</span>
                <span className="font-medium text-green-600">正常</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">内存使用:</span>
                <span className="font-medium">256MB / 2GB</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">CPU 使用:</span>
                <span className="font-medium">15%</span>
              </div>
            </div>

            <div className="flex space-x-2">
              <Button variant="outline" className="flex-1">
                重启服务
              </Button>
              <Button variant="outline" className="flex-1">
                检查更新
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 危险操作区域 */}
      <Card className="border-red-200 dark:border-red-800">
        <CardHeader>
          <CardTitle className="text-red-600">危险操作</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            以下操作可能会影响系统的正常运行，请谨慎操作。
          </p>
          
          <div className="flex space-x-2">
            <Button variant="destructive" className="flex-1">
              清空所有日志
            </Button>
            <Button variant="destructive" className="flex-1">
              重置系统配置
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SettingsPage;