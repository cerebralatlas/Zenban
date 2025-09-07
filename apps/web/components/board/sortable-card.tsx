'use client';

import { useState } from 'react';
import { CSS } from '@dnd-kit/utilities';
import { useSortable } from '@dnd-kit/sortable';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  GripVertical, 
  MoreHorizontal, 
  Edit3, 
  Trash2, 
  User,
  UserX,
  Users,
  Calendar
} from 'lucide-react';
import { Card as BoardCard } from '@zenban/shared-types';
import { AssignCardDialog } from './assign-card-dialog';
import { boardService } from '@/lib/api/board';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface SortableCardProps {
  card: BoardCard;
  isDragOverlay?: boolean;
  canEdit?: boolean;
  boardId?: string;
  onUpdate?: () => void;
}

export function SortableCard({ 
  card, 
  isDragOverlay = false, 
  canEdit = true, 
  boardId = '', 
  onUpdate = () => {} 
}: SortableCardProps) {
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);

  // 快捷分配功能
  const handleQuickAssign = async (assigneeId: string | null) => {
    try {
      await boardService.assignCard(card.id, { assigneeId });
      onUpdate();
      
      if (assigneeId) {
        toast.success('卡片分配成功');
      } else {
        toast.success('已取消分配');
      }
    } catch (error) {
      console.error('分配卡片失败:', error);
      toast.error('分配卡片失败');
    }
  };

  const handleAssignSuccess = () => {
    setAssignDialogOpen(false);
    onUpdate();
  };
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: {
      type: 'card',
      card,
    },
    disabled: !canEdit, // 根据权限禁用拖拽
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  if (isDragOverlay) {
    return (
      <Card className="cursor-pointer shadow-lg opacity-90 rotate-3">
        <CardContent className="p-3">
          <div className="space-y-2">
            <h4 className="font-medium text-sm leading-tight">{card.title}</h4>
            {card.description && (
              <p className="text-xs text-muted-foreground line-clamp-2">
                {card.description}
              </p>
            )}
            {card.assignee && (
              <div className="flex items-center gap-2">
                <Avatar className="h-5 w-5">
                  <AvatarImage src={card.assignee.avatar} />
                  <AvatarFallback className="text-xs">
                    {card.assignee.username.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs text-muted-foreground">
                  {card.assignee.username}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card 
      ref={setNodeRef}
      style={style}
      className={`${canEdit ? 'cursor-pointer hover:shadow-md' : 'cursor-default'} transition-shadow group ${
        isDragging ? 'opacity-50' : ''
      } ${!canEdit ? 'opacity-75' : ''}`}
    >
      <CardContent className="p-3">
        <div className="space-y-2">
          {/* 卡片标题 */}
          <div className="flex items-start gap-2">
            <h4 className="font-medium text-sm leading-tight flex-1">{card.title}</h4>
            {canEdit && (
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {/* 拖拽手柄 */}
                <div 
                  {...attributes}
                  {...listeners}
                  className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-muted"
                >
                  <GripVertical className="h-3 w-3 text-muted-foreground" />
                </div>
                {/* 更多操作 */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                      <MoreHorizontal className="h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem>
                      <Edit3 className="h-4 w-4 mr-2" />
                      编辑卡片
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setAssignDialogOpen(true)}>
                      <Users className="h-4 w-4 mr-2" />
                      分配给成员
                    </DropdownMenuItem>
                    {card.assignee && (
                      <DropdownMenuItem onClick={() => handleQuickAssign(null)}>
                        <UserX className="h-4 w-4 mr-2" />
                        取消分配
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-red-600 focus:text-red-600">
                      <Trash2 className="h-4 w-4 mr-2" />
                      删除卡片
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>
          
          {/* 卡片描述 */}
          {card.description && (
            <p className="text-xs text-muted-foreground line-clamp-2">
              {card.description}
            </p>
          )}

          {/* 底部信息 */}
          <div className="flex items-center justify-between">
            {/* 分配者信息 */}
            {card.assignee && (
              <div className="flex items-center gap-2">
                <Avatar className="h-5 w-5">
                  <AvatarImage src={card.assignee.avatar} />
                  <AvatarFallback className="text-xs">
                    {card.assignee.username.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs text-muted-foreground">
                  {card.assignee.username}
                </span>
              </div>
            )}

            {/* 创建时间 */}
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              <span>
                {formatDistanceToNow(new Date(card.createdAt), { 
                  addSuffix: true,
                  locale: zhCN 
                })}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
      
      {/* 分配卡片对话框 */}
      {!isDragOverlay && boardId && (
        <AssignCardDialog
          open={assignDialogOpen}
          onOpenChange={setAssignDialogOpen}
          card={card}
          boardId={boardId}
          onSuccess={handleAssignSuccess}
        />
      )}
    </Card>
  );
}
