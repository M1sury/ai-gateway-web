import React from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';

import { keysApi } from '@/services/api';
import type { UnifiedKey, UpdateKeyRequest } from '@/types';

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

const updateKeySchema = z.object({
  user_label: z.string().min(1, '密钥名称不能为空').max(100, '密钥名称不能超过100个字符'),
  is_enabled: z.boolean(),
});

type FormData = z.infer<typeof updateKeySchema>;

interface EditKeyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  apiKey: UnifiedKey;
}

const EditKeyDialog: React.FC<EditKeyDialogProps> = ({ open, onOpenChange, apiKey }) => {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(updateKeySchema),
    defaultValues: {
      user_label: apiKey.user_label,
      is_enabled: apiKey.is_enabled,
    },
  });

  React.useEffect(() => {
    if (open) {
      reset({
        user_label: apiKey.user_label,
        is_enabled: apiKey.is_enabled,
      });
    }
  }, [open, apiKey, reset]);

  const updateMutation = useMutation({
    mutationFn: (data: UpdateKeyRequest) => keysApi.update(apiKey.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['keys'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      toast.success('密钥更新成功');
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
          <DialogTitle>编辑 API 密钥</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogBody className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-user-label">密钥名称 *</Label>
              <Input
                id="edit-user-label"
                {...register('user_label')}
                className={errors.user_label ? 'border-red-500' : ''}
              />
              {errors.user_label && (
                <p className="text-sm text-red-500">{errors.user_label.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>密钥信息</Label>
              <div className="p-3 bg-muted rounded-lg">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">密钥类型:</span>
                    <span className="font-medium">{apiKey.key_type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">创建时间:</span>
                    <span className="font-medium">
                      {new Date(apiKey.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">总使用量:</span>
                    <span className="font-medium">{apiKey.usage_count_total.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>密钥值</Label>
              <div className="p-3 bg-muted rounded-lg">
                <code className="text-sm font-mono break-all">{apiKey.api_key}</code>
              </div>
              <p className="text-xs text-muted-foreground">
                密钥值不可修改，如需新密钥请生成新的密钥
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="edit-is-enabled"
                {...register('is_enabled')}
                className="rounded border-gray-300"
              />
              <Label htmlFor="edit-is-enabled" className="text-sm">
                启用此密钥
              </Label>
            </div>

            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
              <div className="flex items-start space-x-2">
                <div className="text-yellow-600 dark:text-yellow-400 mt-0.5">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-yellow-800 dark:text-yellow-200">温馨提示</h4>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                    禁用密钥会立即停止该密钥的所有API访问，可能影响正在使用此密钥的应用程序。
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

export default EditKeyDialog;