import React from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';

import { keysApi } from '@/services/api';
import type { CreateKeyRequest } from '@/types';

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

const generateKeySchema = z.object({
  user_label: z.string().min(1, '密钥名称不能为空').max(100, '密钥名称不能超过100个字符'),
  key_type: z.enum(['production', 'development', 'testing', 'mobile'], {
    required_error: '请选择密钥类型',
  }),
});

type FormData = z.infer<typeof generateKeySchema>;

interface GenerateKeyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const GenerateKeyDialog: React.FC<GenerateKeyDialogProps> = ({ open, onOpenChange }) => {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(generateKeySchema),
    defaultValues: {
      user_label: '',
      key_type: 'development',
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateKeyRequest) => keysApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['keys'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      toast.success('API密钥生成成功');
      reset();
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error('生成失败: ' + error.message);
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
          <DialogTitle>生成新的 API 密钥</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogBody className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="user_label">密钥名称 *</Label>
              <Input
                id="user_label"
                {...register('user_label')}
                placeholder="例如：生产环境应用密钥"
                className={errors.user_label ? 'border-red-500' : ''}
              />
              {errors.user_label && (
                <p className="text-sm text-red-500">{errors.user_label.message}</p>
              )}
              <p className="text-xs text-muted-foreground">
                为此密钥输入一个描述性的名称，便于识别和管理
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="key_type">密钥类型 *</Label>
              <select
                id="key_type"
                {...register('key_type')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="development">开发环境</option>
                <option value="testing">测试环境</option>
                <option value="production">生产环境</option>
                <option value="mobile">移动应用</option>
              </select>
              {errors.key_type && (
                <p className="text-sm text-red-500">{errors.key_type.message}</p>
              )}
              <p className="text-xs text-muted-foreground">
                选择此密钥的使用环境，不同类型的密钥具有不同的前缀标识
              </p>
            </div>

            <div className="p-4 bg-muted/50 rounded-lg border">
              <h4 className="text-sm font-medium mb-2">生成密钥须知：</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• 生成后的密钥将只显示一次，请妥善保存</li>
                <li>• 每个密钥都有默认的使用限制和配额</li>
                <li>• 可以随时在管理界面中禁用或删除密钥</li>
                <li>• 生产环境密钥具有更高的安全要求</li>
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
              生成密钥
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default GenerateKeyDialog;