'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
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
  Loader2, 
  UserX, 
  Crown, 
  UserCheck, 
  Eye 
} from 'lucide-react';
import { boardService } from '@/lib/api/board';
import { CreateCardDto, Card, BoardMember } from '@zenban/shared-types';
import { toast } from 'sonner';

const createCardSchema = z.object({
  title: z.string()
    .min(1, '卡片标题不能为空')
    .max(100, '卡片标题不能超过100个字符'),
  description: z.string()
    .max(500, '描述不能超过500个字符')
    .optional(),
  assigneeId: z.string().optional()
});

// 特殊值常量
const UNASSIGN_VALUE = '__unassign__';

type CardFormData = {
  title: string;
  description?: string;
  assigneeId?: string;
};

interface CreateCardFormProps {
  listId: string;
  boardId: string;
  onSuccess?: (card: Card) => void;
  onCancel?: () => void;
}

export function CreateCardForm({ listId, boardId, onSuccess, onCancel }: CreateCardFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [members, setMembers] = useState<BoardMember[]>([]);
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch
  } = useForm<CardFormData>({
    resolver: zodResolver(createCardSchema),
    defaultValues: {
      assigneeId: UNASSIGN_VALUE
    }
  });

  const assigneeId = watch('assigneeId');

  // 加载看板成员
  const loadMembers = async () => {
    try {
      setIsLoadingMembers(true);
      const response = await boardService.getBoardMembers(boardId);
      setMembers(response.data.allMembers);
    } catch (error) {
      console.error('加载成员列表失败:', error);
      toast.error('加载成员列表失败');
    } finally {
      setIsLoadingMembers(false);
    }
  };

  useEffect(() => {
    loadMembers();
  }, [boardId]);

  const onSubmit = async (data: CardFormData) => {
    setIsSubmitting(true);
    try {
      // 转换分配逻辑
      let createData: CreateCardDto;
      
      if (data.assigneeId === UNASSIGN_VALUE) {
        // 不分配给任何人
        createData = {
          title: data.title,
          description: data.description,
          assignToSelf: false
        };
      } else if (data.assigneeId) {
        // 分配给指定用户 - 先创建卡片，再分配
        createData = {
          title: data.title,
          description: data.description,
          assignToSelf: false
        };
      } else {
        // 默认情况
        createData = {
          title: data.title,
          description: data.description,
          assignToSelf: false
        };
      }

      // 创建卡片
      const response = await boardService.createCard(listId, createData);
      
      // 如果需要分配给指定用户，创建后立即分配
      if (data.assigneeId && data.assigneeId !== UNASSIGN_VALUE) {
        await boardService.assignCard(response.card.id, {
          assigneeId: data.assigneeId
        });
      }
      
      reset();
      onSuccess?.(response.card);
      toast.success('卡片创建成功');
    } catch (error: any) {
      console.error('创建卡片失败:', error);
      toast.error('创建卡片失败');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 角色显示辅助函数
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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">卡片标题</Label>
        <Input
          id="title"
          placeholder="例如：实现用户登录功能"
          {...register('title')}
        />
        {errors.title && (
          <p className="text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">详细描述（可选）</Label>
        <Textarea
          id="description"
          placeholder="详细描述这个任务的具体要求和注意事项..."
          rows={4}
          {...register('description')}
        />
        {errors.description && (
          <p className="text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="assignee">分配给</Label>
        {isLoadingMembers ? (
          <div className="flex items-center justify-center p-4 border rounded">
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            加载成员...
          </div>
        ) : (
          <Select value={assigneeId} onValueChange={(value) => setValue('assigneeId', value)}>
            <SelectTrigger>
              <SelectValue placeholder="选择分配给谁（可选）" />
            </SelectTrigger>
            <SelectContent>
              {/* 不分配选项 */}
              <SelectItem value={UNASSIGN_VALUE}>
                <div className="flex items-center gap-2">
                  <UserX className="h-4 w-4 text-muted-foreground" />
                  <span>暂不分配</span>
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
        <p className="text-xs text-muted-foreground">
          可以在创建后随时修改分配
        </p>
      </div>

      <div className="flex items-center gap-3 pt-4">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="flex-1"
        >
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          创建卡片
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
