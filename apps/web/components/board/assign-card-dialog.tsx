'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  User, 
  UserX, 
  Users,
  Loader2,
  Crown,
  UserCheck,
  Eye
} from 'lucide-react';
import { boardService } from '@/lib/api/board';
import { Card as BoardCard, BoardMember } from '@zenban/shared-types';
import { toast } from 'sonner';

// 特殊值常量，用于表示取消分配
const UNASSIGN_VALUE = '__unassign__';

interface AssignCardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  card: BoardCard;
  boardId: string;
  onSuccess: () => void;
}

export function AssignCardDialog({ 
  open, 
  onOpenChange, 
  card, 
  boardId, 
  onSuccess 
}: AssignCardDialogProps) {
  const [members, setMembers] = useState<BoardMember[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);

  // 加载看板成员
  const loadMembers = async () => {
    try {
      setIsLoading(true);
      const response = await boardService.getBoardMembers(boardId);
      setMembers(response.data.allMembers);
    } catch (error) {
      console.error('加载成员列表失败:', error);
      toast.error('加载成员列表失败');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      loadMembers();
      // 设置初始选中值：有分配者时使用分配者ID，否则使用取消分配的特殊值
      setSelectedUserId(card.assigneeId || UNASSIGN_VALUE);
    }
  }, [open, card.assigneeId]);

  const handleAssign = async () => {
    setIsAssigning(true);
    try {
      // 将特殊值转换为实际的API参数
      const actualAssigneeId = selectedUserId === UNASSIGN_VALUE ? null : selectedUserId;
      
      await boardService.assignCard(card.id, {
        assigneeId: actualAssigneeId
      });
      
      onOpenChange(false);
      onSuccess();
      
      if (actualAssigneeId) {
        const assignee = members.find(m => m.userId === actualAssigneeId);
        toast.success(`已分配给 ${assignee?.user.username}`);
      } else {
        toast.success('已取消分配');
      }
    } catch (error: any) {
      console.error('分配卡片失败:', error);
      toast.error('分配卡片失败');
    } finally {
      setIsAssigning(false);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'OWNER':
      case 'ADMIN':
        return <Crown className="h-3 w-3" />;
      case 'MEMBER':
        return <UserCheck className="h-3 w-3" />;
      case 'VIEWER':
        return <Eye className="h-3 w-3" />;
      default:
        return null;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'OWNER':
      case 'ADMIN':
        return 'bg-red-100 text-red-800';
      case 'MEMBER':
        return 'bg-blue-100 text-blue-800';
      case 'VIEWER':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            分配卡片
          </DialogTitle>
          <DialogDescription>
            将卡片 "<strong>{card.title}</strong>" 分配给团队成员
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* 当前分配状态 */}
          <div className="space-y-2">
            <label className="text-sm font-medium">当前分配</label>
            <div className="p-3 bg-muted/50 rounded-lg">
              {card.assignee ? (
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={card.assignee.avatar} />
                    <AvatarFallback>
                      {card.assignee.username.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-sm">{card.assignee.username}</p>
                    <p className="text-xs text-muted-foreground">{card.assignee.email}</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <UserX className="h-4 w-4" />
                  <span className="text-sm">未分配</span>
                </div>
              )}
            </div>
          </div>

          {/* 成员选择 */}
          <div className="space-y-2">
            <label className="text-sm font-medium">分配给</label>
            {isLoading ? (
              <div className="flex items-center justify-center p-4">
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                加载成员...
              </div>
            ) : (
              <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                <SelectTrigger>
                  <SelectValue placeholder="选择成员或取消分配" />
                </SelectTrigger>
                <SelectContent>
                  {/* 取消分配选项 */}
                  <SelectItem value={UNASSIGN_VALUE}>
                    <div className="flex items-center gap-2">
                      <UserX className="h-4 w-4 text-muted-foreground" />
                      <span>取消分配</span>
                    </div>
                  </SelectItem>
                  
                  {/* 成员列表 */}
                  {members.map((member) => (
                    <SelectItem key={member.userId} value={member.userId}>
                      <div className="flex items-center gap-3 w-full">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={member.user.avatar} />
                          <AvatarFallback className="text-xs">
                            {member.user.username.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">
                            {member.user.username}
                          </p>
                          <div className="flex items-center gap-1">
                            <Badge 
                              variant="secondary" 
                              className={`text-xs ${getRoleColor(member.effectiveRole || member.role)}`}
                            >
                              <span className="flex items-center gap-1">
                                {getRoleIcon(member.effectiveRole || member.role)}
                                {member.effectiveRole || member.role}
                              </span>
                            </Badge>
                            {member.source === 'workspace' && (
                              <span className="text-xs text-muted-foreground">继承</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isAssigning}
          >
            取消
          </Button>
          <Button
            onClick={handleAssign}
            disabled={
              isAssigning || 
              isLoading || 
              (selectedUserId === UNASSIGN_VALUE && !card.assigneeId) ||
              (selectedUserId === card.assigneeId)
            }
          >
            {isAssigning && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {selectedUserId === UNASSIGN_VALUE ? '取消分配' : '分配卡片'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
