'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { workspaceService } from '@/lib/api/workspace';
import { CreateWorkspaceDto, Workspace } from '@zenban/shared-types';
import { toast } from 'sonner';

const createWorkspaceSchema = z.object({
  name: z.string().min(2, '工作区名称至少需要2个字符'),
  description: z.string().optional(),
  slug: z.string()
    .min(3, '标识符至少需要3个字符')
    .regex(/^[a-z0-9-]+$/, '标识符只能包含小写字母、数字和短横线'),
});

type CreateWorkspaceForm = z.infer<typeof createWorkspaceSchema>;

interface CreateWorkspaceFormProps {
  onSuccess: (workspace: Workspace) => void;
}

export function CreateWorkspaceForm({ onSuccess }: CreateWorkspaceFormProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<CreateWorkspaceForm>({
    resolver: zodResolver(createWorkspaceSchema),
  });

  const watchName = watch('name');

  // 自动生成slug
  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setValue('slug', generateSlug(name));
  };

  const onSubmit = async (data: CreateWorkspaceForm) => {
    try {
      setLoading(true);
      const response = await workspaceService.createWorkspace(data);
      onSuccess(response.workspace);
      toast.success('工作区创建成功');
    } catch (error: any) {
      console.error('Failed to create workspace:', error);
      toast.error(error.message || '创建工作区失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">工作区名称 *</Label>
        <Input
          id="name"
          placeholder="例如：我的团队工作区"
          {...register('name')}
          onChange={(e) => {
            register('name').onChange(e);
            handleNameChange(e);
          }}
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="slug">工作区标识符 *</Label>
        <Input
          id="slug"
          placeholder="my-team-workspace"
          {...register('slug')}
        />
        <p className="text-xs text-muted-foreground">
          用于URL中，只能包含小写字母、数字和短横线
        </p>
        {errors.slug && (
          <p className="text-sm text-destructive">{errors.slug.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">描述（可选）</Label>
        <Input
          id="description"
          placeholder="描述这个工作区的用途..."
          {...register('description')}
        />
        {errors.description && (
          <p className="text-sm text-destructive">{errors.description.message}</p>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="submit" disabled={loading}>
          {loading ? '创建中...' : '创建工作区'}
        </Button>
      </div>
    </form>
  );
}
