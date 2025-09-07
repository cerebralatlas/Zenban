'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { boardService } from '@/lib/api/board';
import { CreateListDto, List } from '@zenban/shared-types';

const createListSchema = z.object({
  name: z.string()
    .min(1, '列表名称不能为空')
    .max(50, '列表名称不能超过50个字符')
});

interface CreateListFormProps {
  boardId: string;
  onSuccess?: (list: List) => void;
  onCancel?: () => void;
}

export function CreateListForm({ boardId, onSuccess, onCancel }: CreateListFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<CreateListDto>({
    resolver: zodResolver(createListSchema)
  });

  const onSubmit = async (data: CreateListDto) => {
    setIsSubmitting(true);
    try {
      const response = await boardService.createList(boardId, data);
      reset();
      onSuccess?.(response.list);
    } catch (error: any) {
      console.error('创建列表失败:', error);
      // 这里可以添加错误处理，比如显示toast
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">列表名称</Label>
        <Input
          id="name"
          placeholder="例如：待办事项、进行中、已完成"
          {...register('name')}
        />
        {errors.name && (
          <p className="text-sm text-red-600">{errors.name.message}</p>
        )}
      </div>

      <div className="flex items-center gap-3 pt-4">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="flex-1"
        >
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          创建列表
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
