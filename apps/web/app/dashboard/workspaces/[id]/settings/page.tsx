'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  ArrowLeft, 
  Save,
  Trash2,
  AlertTriangle
} from 'lucide-react';
import { workspaceService } from '@/lib/api/workspace';
import { WorkspaceWithDetails, UpdateWorkspaceDto } from '@zenban/shared-types';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const updateWorkspaceSchema = z.object({
  name: z.string().min(2, '工作区名称至少需要2个字符'),
  description: z.string().optional(),
  slug: z.string()
    .min(3, '标识符至少需要3个字符')
    .regex(/^[a-z0-9-]+$/, '标识符只能包含小写字母、数字和短横线'),
});

type UpdateWorkspaceForm = z.infer<typeof updateWorkspaceSchema>;

export default function WorkspaceSettingsPage() {
  const params = useParams();
  const router = useRouter();
  const workspaceId = params.id as string;
  
  const [workspace, setWorkspace] = useState<WorkspaceWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<UpdateWorkspaceForm>({
    resolver: zodResolver(updateWorkspaceSchema),
  });

  const loadWorkspace = async () => {
    try {
      setLoading(true);
      const response = await workspaceService.getWorkspace(workspaceId);
      setWorkspace(response.workspace);
      
      // 设置表单默认值
      reset({
        name: response.workspace.name,
        description: response.workspace.description || '',
        slug: response.workspace.slug,
      });
    } catch (error) {
      console.error('Failed to load workspace:', error);
      toast.error('加载工作区设置失败');
      router.push('/dashboard/workspaces');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (workspaceId) {
      loadWorkspace();
    }
  }, [workspaceId]);

  const handleUpdate = async (data: UpdateWorkspaceForm) => {
    try {
      setUpdating(true);
      const updateData: UpdateWorkspaceDto = {};
      
      if (data.name !== workspace?.name) updateData.name = data.name;
      if (data.description !== workspace?.description) updateData.description = data.description;
      if (data.slug !== workspace?.slug) updateData.slug = data.slug;

      if (Object.keys(updateData).length === 0) {
        toast.info('没有检测到更改');
        return;
      }

      const response = await workspaceService.updateWorkspace(workspaceId, updateData);
      setWorkspace({ ...workspace!, ...response.workspace });
      toast.success('工作区设置更新成功');
    } catch (error: any) {
      console.error('Failed to update workspace:', error);
      toast.error(error.message || '更新工作区设置失败');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (deleteConfirmation !== workspace?.name) {
      toast.error('请输入正确的工作区名称');
      return;
    }

    try {
      setDeleting(true);
      await workspaceService.deleteWorkspace(workspaceId);
      toast.success('工作区已删除');
      router.push('/dashboard/workspaces');
    } catch (error: any) {
      console.error('Failed to delete workspace:', error);
      toast.error(error.message || '删除工作区失败');
    } finally {
      setDeleting(false);
    }
  };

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

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" disabled>
                <ArrowLeft className="h-4 w-4" />
                返回工作区
              </Button>
              <div className="flex-1">
                <div className="h-6 bg-gray-200 rounded w-48 animate-pulse"></div>
                <div className="h-4 bg-gray-200 rounded w-32 mt-1 animate-pulse"></div>
              </div>
            </div>
          </div>
        </header>
        <main className="container mx-auto px-4 py-6">
          <div className="animate-pulse space-y-4">
            <div className="h-64 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </main>
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Link href="/dashboard/workspaces">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4" />
                  返回工作区列表
                </Button>
              </Link>
            </div>
          </div>
        </header>
        <main className="container mx-auto px-4 py-6">
          <div className="text-center py-12">
            <h3 className="text-lg font-semibold mb-2">工作区不存在</h3>
            <p className="text-muted-foreground">您访问的工作区可能已被删除或您没有权限。</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href={`/dashboard/workspaces/${workspaceId}`}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" />
                返回工作区
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">工作区设置</h1>
              <p className="text-muted-foreground">{workspace.name}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="space-y-6">
          {/* Basic Settings */}
          <Card>
            <CardHeader>
              <CardTitle>基本设置</CardTitle>
              <CardDescription>
                更新工作区的基本信息
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(handleUpdate)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">工作区名称 *</Label>
                  <Input
                    id="name"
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
                    {...register('description')}
                  />
                  {errors.description && (
                    <p className="text-sm text-destructive">{errors.description.message}</p>
                  )}
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={updating}>
                    <Save className="h-4 w-4 mr-2" />
                    {updating ? '保存中...' : '保存更改'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="text-destructive">危险操作</CardTitle>
              <CardDescription>
                以下操作将永久删除数据，请谨慎操作
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="bg-destructive/10 p-4 rounded-md">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
                    <div>
                      <h4 className="font-medium text-destructive">删除工作区</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        删除后将无法恢复，包括：
                      </p>
                      <ul className="text-sm text-muted-foreground mt-2 ml-4 list-disc">
                        <li>所有看板和任务</li>
                        <li>所有成员数据</li>
                        <li>所有历史记录</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="destructive">
                      <Trash2 className="h-4 w-4 mr-2" />
                      删除工作区
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>确认删除工作区</DialogTitle>
                      <DialogDescription>
                        此操作将永久删除工作区 <strong>{workspace.name}</strong> 及其所有数据。
                        此操作无法撤销。
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="delete-confirmation">
                          请输入工作区名称 <strong>{workspace.name}</strong> 以确认删除：
                        </Label>
                        <Input
                          id="delete-confirmation"
                          value={deleteConfirmation}
                          onChange={(e) => setDeleteConfirmation(e.target.value)}
                          placeholder={workspace.name}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setDeleteDialogOpen(false)}
                      >
                        取消
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={handleDelete}
                        disabled={deleting || deleteConfirmation !== workspace.name}
                      >
                        {deleting ? '删除中...' : '确认删除'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
