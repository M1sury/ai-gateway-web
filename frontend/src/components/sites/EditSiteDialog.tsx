import React from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';

import { sitesApi } from '@/services/api';
import type { Site, UpdateSiteRequest } from '@/types';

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

const updateSiteSchema = z.object({
  name: z.string().min(1, '站点名称不能为空').max(100, '站点名称不能超过100个字符'),
  url: z.string().url('请输入有效的URL').min(1, 'URL不能为空'),
  api_key: z.string().min(1, 'API密钥不能为空'),
  health_endpoint: z.string().optional(),
  is_active: z.boolean(),
});

type FormData = z.infer<typeof updateSiteSchema>;

interface EditSiteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  site: Site;
}

const EditSiteDialog: React.FC<EditSiteDialogProps> = ({ open, onOpenChange, site }) => {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(updateSiteSchema),
    defaultValues: {
      name: site.name,
      url: site.url,
      api_key: site.api_key,
      health_endpoint: site.health_endpoint,
      is_active: site.is_active,
    },
  });

  React.useEffect(() => {
    if (open) {
      reset({
        name: site.name,
        url: site.url,
        api_key: site.api_key,
        health_endpoint: site.health_endpoint,
        is_active: site.is_active,
      });
    }
  }, [open, site, reset]);

  const updateMutation = useMutation({
    mutationFn: (data: UpdateSiteRequest) => sitesApi.update(site.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sites'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      toast.success('站点更新成功');
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error('更新失败: ' + error.message);
    },
  });

  const onSubmit = (data: FormData) => {
    updateMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>编辑站点</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogBody className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">站点名称 *</Label>
              <Input
                id="edit-name"
                {...register('name')}
                className={errors.name ? 'border-red-500' : ''}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-url">API Base URL *</Label>
              <Input
                id="edit-url"
                {...register('url')}
                className={errors.url ? 'border-red-500' : ''}
              />
              {errors.url && (
                <p className="text-sm text-red-500">{errors.url.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-api-key">API 密钥 *</Label>
              <Input
                id="edit-api-key"
                type="password"
                {...register('api_key')}
                className={errors.api_key ? 'border-red-500' : ''}
              />
              {errors.api_key && (
                <p className="text-sm text-red-500">{errors.api_key.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-health-endpoint">健康检查端点</Label>
              <Input
                id="edit-health-endpoint"
                {...register('health_endpoint')}
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="edit-is-active"
                {...register('is_active')}
                className="rounded border-gray-300"
              />
              <Label htmlFor="edit-is-active" className="text-sm">
                启用此站点
              </Label>
            </div>

            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-start space-x-2">
                <div className="text-blue-600 dark:text-blue-400 mt-0.5">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200">注意事项</h4>
                  <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                    修改API密钥或URL后，系统会自动进行连接测试。请确保新的配置信息正确有效。
                  </p>
                </div>
              </div>
            </div>
          </DialogBody>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              取消
            </Button>
            <Button type="submit" loading={isSubmitting}>
              保存更改
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditSiteDialog;