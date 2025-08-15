import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, RefreshCw, Edit, Trash2, Copy, Play, Pause, BarChart } from 'lucide-react';
import { toast } from 'sonner';

import { keysApi, statsApi } from '@/services/api';
import { formatDate, formatRelativeTime, formatNumber, copyToClipboard } from '@/utils';
import type { UnifiedKey } from '@/types';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import GenerateKeyDialog from '@/components/keys/GenerateKeyDialog';
import EditKeyDialog from '@/components/keys/EditKeyDialog';
import KeyStatsDialog from '@/components/keys/KeyStatsDialog';
import DeleteConfirmDialog from '@/components/common/DeleteConfirmDialog';

const ApiKeysPage: React.FC = () => {
  const [showGenerateDialog, setShowGenerateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showStatsDialog, setShowStatsDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedKey, setSelectedKey] = useState<UnifiedKey | null>(null);

  const queryClient = useQueryClient();

  // 获取密钥列表
  const { data: keysData, isLoading, error } = useQuery({
    queryKey: ['keys'],
    queryFn: () => keysApi.getAll(),
  });

  // 获取系统统计
  const { data: stats } = useQuery({
    queryKey: ['stats', 'summary'],
    queryFn: () => statsApi.getSummary(),
  });

  // 删除密钥
  const deleteMutation = useMutation({
    mutationFn: (id: number) => keysApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['keys'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      toast.success('密钥删除成功');
      setShowDeleteDialog(false);
      setSelectedKey(null);
    },
    onError: (error) => {
      toast.error('删除失败: ' + error.message);
    },
  });

  // 切换密钥状态
  const toggleMutation = useMutation({
    mutationFn: ({ id, enabled }: { id: number; enabled: boolean }) => 
      keysApi.update(id, { is_enabled: enabled }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['keys'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      toast.success('密钥状态更新成功');
    },
    onError: (error) => {
      toast.error('状态更新失败: ' + error.message);
    },
  });

  const handleEdit = (key: UnifiedKey) => {
    setSelectedKey(key);
    setShowEditDialog(true);
  };

  const handleDelete = (key: UnifiedKey) => {
    setSelectedKey(key);
    setShowDeleteDialog(true);
  };

  const handleStats = (key: UnifiedKey) => {
    setSelectedKey(key);
    setShowStatsDialog(true);
  };

  const handleToggle = (key: UnifiedKey) => {
    toggleMutation.mutate({ id: key.id, enabled: !key.is_enabled });
  };

  const handleCopy = async (text: string) => {
    const success = await copyToClipboard(text);
    if (success) {
      toast.success('已复制到剪贴板');
    } else {
      toast.error('复制失败');
    }
  };

  const keys = keysData?.data || [];
  const totalUsage24h = keys.reduce((sum, key) => sum + key.usage_count_daily, 0);
  const mostActiveKey = keys.reduce((max, key) => 
    key.usage_count_daily > max.usage_count_daily ? key : max, 
    keys[0] || { usage_count_daily: 0 }
  );

  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总密钥数</CardTitle>
            <div className="h-8 w-8 rounded-lg bg-blue-500 flex items-center justify-center">
              <Copy className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.total_keys || 0}</div>
            <p className="text-xs text-muted-foreground">+3 较上月</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">活跃密钥</CardTitle>
            <div className="h-8 w-8 rounded-lg bg-green-500 flex items-center justify-center">
              <Play className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.active_keys || 0}</div>
            <p className="text-xs text-muted-foreground">
              {stats?.total_keys ? 
                `${((stats.active_keys / stats.total_keys) * 100).toFixed(1)}% 启用率` : 
                '0% 启用率'
              }
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">24小时请求</CardTitle>
            <div className="h-8 w-8 rounded-lg bg-purple-500 flex items-center justify-center">
              <BarChart className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(totalUsage24h)}</div>
            <p className="text-xs text-muted-foreground">+12.5% 较昨日</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">最活跃密钥</CardTitle>
            <div className="h-8 w-8 rounded-lg bg-yellow-500 flex items-center justify-center">
              <RefreshCw className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(mostActiveKey?.usage_count_daily || 0)}</div>
            <p className="text-xs text-muted-foreground">今日请求</p>
          </CardContent>
        </Card>
      </div>

      {/* 密钥表格 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>API 密钥</CardTitle>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => queryClient.invalidateQueries({ queryKey: ['keys'] })}
                disabled={isLoading}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                刷新
              </Button>
              <Button onClick={() => setShowGenerateDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                生成密钥
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {error ? (
            <div className="text-center text-red-500 py-4">
              加载失败: {error.message}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>密钥信息</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>24小时使用量</TableHead>
                  <TableHead>总使用量</TableHead>
                  <TableHead>创建时间</TableHead>
                  <TableHead>最后使用</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-4">
                      加载中...
                    </TableCell>
                  </TableRow>
                ) : keys.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-4 text-muted-foreground">
                      暂无密钥数据
                    </TableCell>
                  </TableRow>
                ) : (
                  keys.map((key) => (
                    <TableRow key={key.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium mb-2">{key.user_label}</div>
                          <div className="flex items-center space-x-2">
                            <code className="px-2 py-1 bg-muted text-xs rounded font-mono">
                              {key.api_key.substring(0, 20)}...
                            </code>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleCopy(key.api_key)}
                              title="复制密钥"
                              className="h-6 w-6"
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                          <div className="mt-1">
                            <Badge variant="outline" className="text-xs">
                              {key.key_type}
                            </Badge>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={key.is_enabled ? 'success' : 'secondary'}>
                          {key.is_enabled ? '启用' : '停用'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{formatNumber(key.usage_count_daily)}</div>
                          <div className="w-20 bg-gray-200 rounded-full h-1.5 mt-1">
                            <div 
                              className="bg-blue-600 h-1.5 rounded-full" 
                              style={{ 
                                width: `${Math.min((key.usage_count_daily / 5000) * 100, 100)}%` 
                              }}
                            ></div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {formatNumber(key.usage_count_total)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(key.created_at, 'yyyy-MM-dd')}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {key.last_used_at ? formatRelativeTime(key.last_used_at) : '从未使用'}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleStats(key)}
                            title="查看统计"
                          >
                            <BarChart className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(key)}
                            title="编辑"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleToggle(key)}
                            title={key.is_enabled ? '停用' : '启用'}
                            disabled={toggleMutation.isPending}
                          >
                            {key.is_enabled ? (
                              <Pause className="h-4 w-4" />
                            ) : (
                              <Play className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(key)}
                            title="删除"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* 生成密钥对话框 */}
      <GenerateKeyDialog
        open={showGenerateDialog}
        onOpenChange={setShowGenerateDialog}
      />

      {/* 编辑密钥对话框 */}
      {selectedKey && (
        <EditKeyDialog
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
          apiKey={selectedKey}
        />
      )}

      {/* 统计对话框 */}
      {selectedKey && (
        <KeyStatsDialog
          open={showStatsDialog}
          onOpenChange={setShowStatsDialog}
          keyId={selectedKey.id}
        />
      )}

      {/* 删除确认对话框 */}
      {selectedKey && (
        <DeleteConfirmDialog
          open={showDeleteDialog}
          onOpenChange={setShowDeleteDialog}
          onConfirm={() => deleteMutation.mutate(selectedKey.id)}
          title="删除密钥"
          description={`确定要删除密钥 "${selectedKey.user_label}" 吗？此操作无法撤销，且可能影响正在使用此密钥的应用。`}
          loading={deleteMutation.isPending}
        />
      )}
    </div>
  );
};

export default ApiKeysPage;