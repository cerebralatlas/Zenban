'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Settings, 
  Edit3, 
  Trash2, 
  AlertTriangle,
  Loader2,
  Users,
  Plus
} from 'lucide-react';
import { boardService } from '@/lib/api/board';
import { BoardWithDetails, UpdateBoardDto, AddBoardMemberDto } from '@zenban/shared-types';
import { toast } from 'sonner';

const updateBoardSchema = z.object({
  name: z.string()
    .min(2, '看板名称至少需要2个字符')
    .max(50, '看板名称不能超过50个字符'),
  description: z.string()
    .max(200, '描述不能超过200个字符')
    .optional()
});

type BoardFormData = {
  name: string;
  description?: string;
};

const addMemberSchema = z.object({
  email: z.string()
    .email('请输入有效的邮箱地址'),
  role: z.enum(['ADMIN', 'MEMBER', 'VIEWER'])
});

type MemberFormData = {
  email: string;
  role: 'ADMIN' | 'MEMBER' | 'VIEWER';
};

interface BoardSettingsProps {
  board: BoardWithDetails;
  canManage: boolean;
  onUpdate: () => void;
}

export function BoardSettings({ board, canManage, onUpdate }: BoardSettingsProps) {
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [membersDialogOpen, setMembersDialogOpen] = useState(false);
  const [addMemberDialogOpen, setAddMemberDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register: registerBoard,
    handleSubmit: handleSubmitBoard,
    formState: { errors: boardErrors, isSubmitting: isBoardSubmitting },
    reset: resetBoard
  } = useForm<BoardFormData>({
    resolver: zodResolver(updateBoardSchema),
    defaultValues: {
      name: board.name,
      description: board.description || ''
    }
  });

  const {
    register: registerMember,
    handleSubmit: handleSubmitMember,
    formState: { errors: memberErrors, isSubmitting: isMemberSubmitting },
    reset: resetMember
  } = useForm<MemberFormData>({
    resolver: zodResolver(addMemberSchema),
    defaultValues: {
      role: 'MEMBER'
    }
  });

  const handleUpdateBoard = async (data: BoardFormData) => {
    try {
      await boardService.updateBoard(board.id, data);
      setEditDialogOpen(false);
      onUpdate();
      toast.success('看板更新成功');
    } catch (error) {
      console.error('更新看板失败:', error);
      toast.error('更新看板失败');
    }
  };

  const handleDeleteBoard = async () => {
    setIsDeleting(true);
    try {
      await boardService.deleteBoard(board.id);
      setDeleteDialogOpen(false);
      toast.success('看板删除成功');
      // 这里可能需要重定向到工作区页面
      window.location.href = `/dashboard/workspaces/${board.workspaceId}`;
    } catch (error) {
      console.error('删除看板失败:', error);
      toast.error('删除看板失败');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAddMember = async (data: MemberFormData) => {
    try {
      // 转换为正确的类型
      const memberData: AddBoardMemberDto = {
        email: data.email,
        role: data.role as any // 临时类型转换，因为枚举值相同
      };
      await boardService.addBoardMember(board.id, memberData);
      setAddMemberDialogOpen(false);
      resetMember();
      onUpdate();
      toast.success('成员添加成功');
    } catch (error) {
      console.error('添加成员失败:', error);
      toast.error('添加成员失败');
    }
  };

  if (!canManage) {
    return null;
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            设置
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={() => setEditDialogOpen(true)}>
            <Edit3 className="h-4 w-4 mr-2" />
            编辑看板
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setMembersDialogOpen(true)}>
            <Users className="h-4 w-4 mr-2" />
            管理成员
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={() => setDeleteDialogOpen(true)}
            className="text-red-600 focus:text-red-600"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            删除看板
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* 编辑看板对话框 */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>编辑看板</DialogTitle>
            <DialogDescription>
              修改看板的基本信息
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitBoard(handleUpdateBoard)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="board-name">看板名称</Label>
              <Input
                id="board-name"
                {...registerBoard('name')}
              />
              {boardErrors.name && (
                <p className="text-sm text-red-600">{boardErrors.name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="board-description">描述（可选）</Label>
              <Textarea
                id="board-description"
                rows={3}
                {...registerBoard('description')}
              />
              {boardErrors.description && (
                <p className="text-sm text-red-600">{boardErrors.description.message}</p>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditDialogOpen(false)}
                disabled={isBoardSubmitting}
              >
                取消
              </Button>
              <Button type="submit" disabled={isBoardSubmitting}>
                {isBoardSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                保存更改
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* 删除看板对话框 */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              删除看板
            </DialogTitle>
            <DialogDescription>
              确定要删除看板 "<strong>{board.name}</strong>" 吗？
              <br />
              <span className="text-red-600">
                此操作将删除看板及其所有列表和卡片，且无法撤销。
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
              onClick={handleDeleteBoard}
              disabled={isDeleting}
            >
              {isDeleting ? '删除中...' : '确认删除'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 成员管理对话框 */}
      <Dialog open={membersDialogOpen} onOpenChange={setMembersDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>管理看板成员</DialogTitle>
            <DialogDescription>
              查看和管理看板的成员权限
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="font-medium">成员列表</h4>
              <Button onClick={() => setAddMemberDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                添加成员
              </Button>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {board.allMembers?.map((member) => (
                <div key={member.id || member.userId} className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <p className="font-medium">{member.user.username}</p>
                    <p className="text-sm text-muted-foreground">{member.user.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm px-2 py-1 bg-muted rounded">
                      {member.effectiveRole}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {member.source === 'workspace' ? '工作区继承' : '直接成员'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 添加成员对话框 */}
      <Dialog open={addMemberDialogOpen} onOpenChange={setAddMemberDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>添加看板成员</DialogTitle>
            <DialogDescription>
              邀请用户加入此看板
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitMember(handleAddMember)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="member-email">邮箱地址</Label>
              <Input
                id="member-email"
                type="email"
                placeholder="user@example.com"
                {...registerMember('email')}
              />
              {memberErrors.email && (
                <p className="text-sm text-red-600">{memberErrors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="member-role">角色</Label>
              <select
                id="member-role"
                className="w-full p-2 border rounded"
                {...registerMember('role')}
              >
                <option value="MEMBER">成员</option>
                <option value="ADMIN">管理员</option>
                <option value="VIEWER">观察者</option>
              </select>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddMemberDialogOpen(false)}
                disabled={isMemberSubmitting}
              >
                取消
              </Button>
              <Button type="submit" disabled={isMemberSubmitting}>
                {isMemberSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                添加成员
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
