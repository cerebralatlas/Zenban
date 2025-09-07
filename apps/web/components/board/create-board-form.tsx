'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { boardService } from '@/lib/api/board';
import { CreateBoardDto, Board } from '@zenban/shared-types';

const createBoardSchema = z.object({
  name: z.string()
    .min(2, '看板名称至少需要2个字符')
    .max(50, '看板名称不能超过50个字符'),
  description: z.string()
    .max(200, '描述不能超过200个字符')
    .optional()
});

interface CreateBoardFormProps {
  workspaceId: string;
  onSuccess?: (board: Board) => void;
  onCancel?: () => void;
}

export function CreateBoardForm({ workspaceId, onSuccess, onCancel }: CreateBoardFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<CreateBoardDto>({
    resolver: zodResolver(createBoardSchema)
  });

  const onSubmit = async (data: CreateBoardDto) => {
    setIsSubmitting(true);
    try {
      const response = await boardService.createBoard(workspaceId, data);
      reset();
      onSuccess?.(response.board);
    } catch (error: any) {
      console.error('创建看板失败:', error);
      // 这里可以添加错误处理，比如显示toast
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">看板名称</Label>
        <Input
          id="name"
          placeholder="例如：产品开发"
          {...register('name')}
        />
        {errors.name && (
          <p className="text-sm text-red-600">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">描述（可选）</Label>
        <Textarea
          id="description"
          placeholder="简要描述这个看板的用途..."
          rows={3}
          {...register('description')}
        />
        {errors.description && (
          <p className="text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div className="flex items-center gap-3 pt-4">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="flex-1"
        >
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          创建看板
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            取消
          </Button>
        )}
      </div>
    </form>
  );
}
