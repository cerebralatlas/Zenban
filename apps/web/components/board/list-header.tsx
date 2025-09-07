'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  MoreHorizontal, 
  Edit3, 
  Trash2, 
  Save, 
  X,
  AlertTriangle
} from 'lucide-react';
import { boardService } from '@/lib/api/board';
import { List, UpdateListDto } from '@zenban/shared-types';
import { toast } from 'sonner';

const updateListSchema = z.object({
  name: z.string()
    .min(1, '列表名称不能为空')
    .max(50, '列表名称不能超过50个字符')
});

type ListFormData = {
  name: string;
};

interface ListHeaderProps {
  list: List;
  canEdit: boolean;
  onUpdate: () => void;
}

export function ListHeader({ list, canEdit, onUpdate }: ListHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue
  } = useForm<ListFormData>({
    resolver: zodResolver(updateListSchema),
    defaultValues: {
      name: list.name
    }
  });

  const handleEdit = () => {
    setIsEditing(true);
    setValue('name', list.name);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    reset({ name: list.name });
  };

  const handleSave = async (data: ListFormData) => {
    try {
      await boardService.updateList(list.id, data);
      setIsEditing(false);
      onUpdate();
      toast.success('列表更新成功');
    } catch (error) {
      console.error('更新列表失败:', error);
      toast.error('更新列表失败');
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await boardService.deleteList(list.id);
      setDeleteDialogOpen(false);
      onUpdate();
      toast.success('列表删除成功');
    } catch (error) {
      console.error('删除列表失败:', error);
      toast.error('删除列表失败');
    } finally {
      setIsDeleting(false);
    }
  };

  if (isEditing) {
    return (
      <form onSubmit={handleSubmit(handleSave)} className="flex items-center gap-2 p-2">
        <div className="flex-1">
          <Input
            {...register('name')}
            className="h-8 text-sm font-medium"
            autoFocus
            onBlur={() => {
              // 如果没有错误且值有变化，自动保存
              if (!errors.name) {
                handleSubmit(handleSave)();
              }
            }}
          />
          {errors.name && (
            <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button
            type="submit"
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0"
            disabled={isSubmitting}
          >
            <Save className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0"
            onClick={handleCancelEdit}
            disabled={isSubmitting}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </form>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between p-3 pb-2">
        <h3 className="font-medium text-sm truncate flex-1 mr-2">
          {list.name}
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
            {list.cards?.length || 0}
          </span>
          {canEdit && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={handleEdit}>
                  <Edit3 className="h-4 w-4 mr-2" />
                  编辑列表
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => setDeleteDialogOpen(true)}
                  className="text-red-600 focus:text-red-600"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  删除列表
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* 删除确认对话框 */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              删除列表
            </DialogTitle>
            <DialogDescription>
              确定要删除列表 "<strong>{list.name}</strong>" 吗？
              <br />
              <span className="text-red-600">
                此操作将同时删除列表中的所有卡片，且无法撤销。
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={isDeleting}
            >
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? '删除中...' : '确认删除'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
