import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, RefreshCw, Edit, Trash2, Activity } from 'lucide-react';
import { toast } from 'sonner';

import { sitesApi, statsApi } from '@/services/api';
import { formatDate, formatRelativeTime, getHealthStatusColor, getStatusIcon } from '@/utils';
import type { Site, CreateSiteRequest } from '@/types';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import AddSiteDialog from '@/components/sites/AddSiteDialog';
import EditSiteDialog from '@/components/sites/EditSiteDialog';
import DeleteConfirmDialog from '@/components/common/DeleteConfirmDialog';

const SitesPage: React.FC = () => {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);

  const queryClient = useQueryClient();

  // 获取站点列表
  const { data: sitesData, isLoading, error } = useQuery({
    queryKey: ['sites'],
    queryFn: () => sitesApi.getAll(),
  });

  // 获取系统统计
  const { data: stats } = useQuery({
    queryKey: ['stats', 'summary'],
    queryFn: () => statsApi.getSummary(),
  });

  // 删除站点
  const deleteMutation = useMutation({
    mutationFn: (id: number) => sitesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sites'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      toast.success('站点删除成功');
      setShowDeleteDialog(false);
      setSelectedSite(null);
    },
    onError: (error) => {
      toast.error('删除失败: ' + error.message);
    },
  });

  // 健康检查
  const healthCheckMutation = useMutation({
    mutationFn: (id: number) => sitesApi.healthCheck(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sites'] });
      toast.success('健康检查已触发');
    },
    onError: (error) => {
      toast.error('健康检查失败: ' + error.message);
    },
  });

  const handleEdit = (site: Site) => {
    setSelectedSite(site);
    setShowEditDialog(true);
  };

  const handleDelete = (site: Site) => {
    setSelectedSite(site);
    setShowDeleteDialog(true);
  };

  const handleHealthCheck = (id: number) => {
    healthCheckMutation.mutate(id);
  };

  const sites = sitesData?.data || [];

  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总站点数</CardTitle>
            <div className="h-8 w-8 rounded-lg bg-blue-500 flex items-center justify-center">
              <Activity className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.total_sites || 0}</div>
            <p className="text-xs text-muted-foreground">+2 较上月</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">活跃站点</CardTitle>
            <div className="h-8 w-8 rounded-lg bg-green-500 flex items-center justify-center">
              <Activity className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.active_sites || 0}</div>
            <p className="text-xs text-muted-foreground">
              {stats?.total_sites ? 
                `${((stats.active_sites / stats.total_sites) * 100).toFixed(1)}% 在线率` : 
                '0% 在线率'
              }
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">问题站点</CardTitle>
            <div className="h-8 w-8 rounded-lg bg-yellow-500 flex items-center justify-center">
              <Activity className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.sites_with_issues || 0}</div>
            <p className="text-xs text-muted-foreground">需要关注</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">平均响应时间</CardTitle>
            <div className="h-8 w-8 rounded-lg bg-purple-500 flex items-center justify-center">
              <Activity className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(stats?.average_response_time || 0)}ms</div>
            <p className="text-xs text-muted-foreground">-15ms 较昨日</p>
          </CardContent>
        </Card>
      </div>

      {/* 站点表格 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>注册站点</CardTitle>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => queryClient.invalidateQueries({ queryKey: ['sites'] })}
                disabled={isLoading}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                刷新
              </Button>
              <Button onClick={() => setShowAddDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                添加站点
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
                  <TableHead>站点信息</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>健康状态</TableHead>
                  <TableHead>API密钥</TableHead>
                  <TableHead>最后检查</TableHead>
                  <TableHead>响应时间</TableHead>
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
                ) : sites.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-4 text-muted-foreground">
                      暂无站点数据
                    </TableCell>
                  </TableRow>
                ) : (
                  sites.map((site) => (
                    <TableRow key={site.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{site.name}</div>
                          <div className="text-sm text-muted-foreground">{site.url}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={site.is_active ? 'success' : 'secondary'}>
                          {site.is_active ? '激活' : '停用'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <div
                            className={`w-2 h-2 rounded-full ${
                              site.health_status === 'healthy' 
                                ? 'bg-green-500' 
                                : site.health_status === 'warning' 
                                ? 'bg-yellow-500' 
                                : 'bg-red-500'
                            }`}
                          />
                          <span className="text-sm">
                            {site.health_status === 'healthy' ? '正常' : 
                             site.health_status === 'warning' ? '警告' : '错误'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono text-xs">
                          {site.api_key.substring(0, 12)}...
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {site.last_checked_at ? formatRelativeTime(site.last_checked_at) : '未检查'}
                      </TableCell>
                      <TableCell>
                        <span className={`text-sm font-medium ${
                          site.response_time < 200 ? 'text-green-600' :
                          site.response_time < 500 ? 'text-yellow-600' :
                          site.response_time < 1000 ? 'text-orange-600' : 'text-red-600'
                        }`}>
                          {site.response_time > 0 ? `${site.response_time}ms` : 'N/A'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleHealthCheck(site.id)}
                            disabled={healthCheckMutation.isPending}
                            title="健康检查"
                          >
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(site)}
                            title="编辑"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(site)}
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

      {/* 添加站点对话框 */}
      <AddSiteDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
      />

      {/* 编辑站点对话框 */}
      {selectedSite && (
        <EditSiteDialog
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
          site={selectedSite}
        />
      )}

      {/* 删除确认对话框 */}
      {selectedSite && (
        <DeleteConfirmDialog
          open={showDeleteDialog}
          onOpenChange={setShowDeleteDialog}
          onConfirm={() => deleteMutation.mutate(selectedSite.id)}
          title="删除站点"
          description={`确定要删除站点 "${selectedSite.name}" 吗？此操作无法撤销。`}
          loading={deleteMutation.isPending}
        />
      )}
    </div>
  );
};

export default SitesPage;