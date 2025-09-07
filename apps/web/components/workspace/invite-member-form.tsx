'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { workspaceService } from '@/lib/api/workspace';
import { InviteMemberDto, WorkspaceRole } from '@zenban/shared-types';
import { toast } from 'sonner';

const inviteMemberSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  role: z.nativeEnum(WorkspaceRole).refine(val => Object.values(WorkspaceRole).includes(val), {
    message: '请选择角色',
  }),
});

type InviteMemberForm = z.infer<typeof inviteMemberSchema>;

interface InviteMemberFormProps {
  workspaceId: string;
  onSuccess: () => void;
}

export function InviteMemberForm({ workspaceId, onSuccess }: InviteMemberFormProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<InviteMemberForm>({
    resolver: zodResolver(inviteMemberSchema),
    defaultValues: {
      role: WorkspaceRole.MEMBER,
    },
  });

  const onSubmit = async (data: InviteMemberForm) => {
    try {
      setLoading(true);
      await workspaceService.inviteMember(workspaceId, data);
      onSuccess();
      toast.success('成员邀请成功');
    } catch (error: any) {
      console.error('Failed to invite member:', error);
      toast.error(error.message || '邀请成员失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">邮箱地址 *</Label>
        <Input
          id="email"
          type="email"
          placeholder="user@example.com"
          {...register('email')}
        />
        {errors.email && (
          <p className="text-sm text-destructive">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="role">角色 *</Label>
        <Select
          onValueChange={(value) => setValue('role', value as WorkspaceRole)}
          defaultValue={WorkspaceRole.MEMBER}
        >
          <SelectTrigger>
            <SelectValue placeholder="选择角色" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={WorkspaceRole.MEMBER}>
              <div className="flex flex-col items-start">
                <span>成员</span>
                <span className="text-xs text-muted-foreground">
                  可以查看和编辑工作区内容
                </span>
              </div>
            </SelectItem>
            <SelectItem value={WorkspaceRole.VIEWER}>
              <div className="flex flex-col items-start">
                <span>观察者</span>
                <span className="text-xs text-muted-foreground">
                  只能查看工作区内容
                </span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
        {errors.role && (
          <p className="text-sm text-destructive">{errors.role.message}</p>
        )}
      </div>

      <div className="bg-muted p-3 rounded-md">
        <p className="text-sm text-muted-foreground">
          邀请的用户将收到加入工作区的通知，需要他们接受邀请后才能成为正式成员。
        </p>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="submit" disabled={loading}>
          {loading ? '邀请中...' : '发送邀请'}
        </Button>
      </div>
    </form>
  );
}
