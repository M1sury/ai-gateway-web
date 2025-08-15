import React from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';

import { sitesApi } from '@/services/api';
import type { CreateSiteRequest } from '@/types';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from '@/components/ui/Dialog';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';

const createSiteSchema = z.object({
  name: z.string().min(1, '站点名称不能为空').max(100, '站点名称不能超过100个字符'),
  url: z.string().url('请输入有效的URL').min(1, 'URL不能为空'),
  api_key: z.string().min(1, 'API密钥不能为空'),
  health_endpoint: z.string().optional(),
});

type FormData = z.infer<typeof createSiteSchema>;

interface AddSiteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AddSiteDialog: React.FC<AddSiteDialogProps> = ({ open, onOpenChange }) => {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(createSiteSchema),
    defaultValues: {
      name: '',
      url: '',
      api_key: '',
      health_endpoint: '/health',
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateSiteRequest) => sitesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sites'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      toast.success('站点添加成功');
      reset();
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error('添加失败: ' + error.message);
    },
  });

  const onSubmit = (data: FormData) => {
    createMutation.mutate(data);
  };

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>添加新站点</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogBody className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">站点名称 *</Label>
              <Input
                id="name"
                {...register('name')}
                placeholder="例如：CharityAI Platform"
                className={errors.name ? 'border-red-500' : ''}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="url">API Base URL *</Label>
              <Input
                id="url"
                {...register('url')}
                placeholder="https://api.example.org"
                className={errors.url ? 'border-red-500' : ''}
              />
              {errors.url && (
                <p className="text-sm text-red-500">{errors.url.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="api_key">API 密钥 *</Label>
              <Input
                id="api_key"
                type="password"
                {...register('api_key')}
                placeholder="输入站点的API密钥"
                className={errors.api_key ? 'border-red-500' : ''}
              />
              {errors.api_key && (
                <p className="text-sm text-red-500">{errors.api_key.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="health_endpoint">健康检查端点</Label>
              <Input
                id="health_endpoint"
                {...register('health_endpoint')}
                placeholder="/health"
              />
              <p className="text-xs text-muted-foreground">
                用于监控站点可用性的端点（相对于基础URL）
              </p>
            </div>

            <div className="p-4 bg-muted/50 rounded-lg border">
              <h4 className="text-sm font-medium mb-2">添加站点前请确认：</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• API密钥有效且具有适当权限</li>
                <li>• 健康检查端点返回200状态码</li>
                <li>• 站点支持所需的AI模型端点</li>
                <li>• 基础URL可从网关服务器访问</li>
              </ul>
            </div>
          </DialogBody>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              取消
            </Button>
            <Button type="submit" loading={isSubmitting}>
              测试并添加站点
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddSiteDialog;