'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  ArrowLeft, 
  Users, 
  FolderKanban, 
  Settings,
  Plus,
  MoreHorizontal,
  Crown,
  Eye,
  UserCheck,
  Edit3,
  Trash2,
  AlertTriangle
} from 'lucide-react';
import { workspaceService } from '@/lib/api/workspace';
import { boardService } from '@/lib/api/board';
import { WorkspaceWithDetails, WorkspaceRole, WorkspaceMember, UpdateMemberDto, Board } from '@zenban/shared-types';
import { InviteMemberForm } from '@/components/workspace/invite-member-form';
import { CreateBoardForm } from '@/components/board/create-board-form';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export default function WorkspaceDetailPage() {
  const params = useParams();
  const workspaceId = params.id as string;
  
  const [workspace, setWorkspace] = useState<WorkspaceWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [createBoardDialogOpen, setCreateBoardDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  
  // 成员管理相关状态
  const [selectedMember, setSelectedMember] = useState<WorkspaceMember | null>(null);
  const [changeRoleDialogOpen, setChangeRoleDialogOpen] = useState(false);
  const [removeMemberDialogOpen, setRemoveMemberDialogOpen] = useState(false);
  const [newRole, setNewRole] = useState<WorkspaceRole>(WorkspaceRole.MEMBER);
  const [isUpdatingMember, setIsUpdatingMember] = useState(false);

  const loadWorkspace = async () => {
    try {
      setLoading(true);
      const response = await workspaceService.getWorkspace(workspaceId);
      setWorkspace(response.workspace);
    } catch (error) {
      console.error('Failed to load workspace:', error);
      toast.error('加载工作区详情失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (workspaceId) {
      loadWorkspace();
    }
  }, [workspaceId]);

  const handleInviteSuccess = () => {
    setInviteDialogOpen(false);
    loadWorkspace(); // 重新加载数据
    toast.success('成员邀请成功');
  };

  const handleCreateBoardSuccess = (newBoard: Board) => {
    setCreateBoardDialogOpen(false);
    loadWorkspace(); // 重新加载数据
    toast.success('看板创建成功');
  };

  // 成员管理处理函数
  const handleMemberAction = (member: WorkspaceMember, action: 'changeRole' | 'remove') => {
    setSelectedMember(member);
    if (action === 'changeRole') {
      setNewRole(member.role === WorkspaceRole.MEMBER ? WorkspaceRole.VIEWER : WorkspaceRole.MEMBER);
      setChangeRoleDialogOpen(true);
    } else {
      setRemoveMemberDialogOpen(true);
    }
  };

  const handleChangeRole = async () => {
    if (!selectedMember) return;
    
    setIsUpdatingMember(true);
    try {
      await workspaceService.updateMember(workspaceId, selectedMember.userId, { role: newRole });
      setChangeRoleDialogOpen(false);
      setSelectedMember(null);
      loadWorkspace(); // 重新加载数据
      toast.success('成员角色更新成功');
    } catch (error: any) {
      console.error('更新成员角色失败:', error);
      toast.error('更新成员角色失败');
    } finally {
      setIsUpdatingMember(false);
    }
  };

  const handleRemoveMember = async () => {
    if (!selectedMember) return;
    
    setIsUpdatingMember(true);
    try {
      await workspaceService.removeMember(workspaceId, selectedMember.userId);
      setRemoveMemberDialogOpen(false);
      setSelectedMember(null);
      loadWorkspace(); // 重新加载数据
      toast.success('成员移除成功');
    } catch (error: any) {
      console.error('移除成员失败:', error);
      toast.error('移除成员失败');
    } finally {
      setIsUpdatingMember(false);
    }
  };

  const getRoleIcon = (role: WorkspaceRole) => {
    switch (role) {
      case WorkspaceRole.OWNER:
        return <Crown className="h-4 w-4" />;
      case WorkspaceRole.MEMBER:
        return <UserCheck className="h-4 w-4" />;
      case WorkspaceRole.VIEWER:
        return <Eye className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getRoleColor = (role: WorkspaceRole) => {
    switch (role) {
      case WorkspaceRole.OWNER:
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case WorkspaceRole.MEMBER:
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case WorkspaceRole.VIEWER:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getRoleLabel = (role: WorkspaceRole) => {
    switch (role) {
      case WorkspaceRole.OWNER:
        return '所有者';
      case WorkspaceRole.MEMBER:
        return '成员';
      case WorkspaceRole.VIEWER:
        return '观察者';
      default:
        return '未知';
    }
  };

  const canManageWorkspace = workspace?.userRole === WorkspaceRole.OWNER;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" disabled>
                <ArrowLeft className="h-4 w-4" />
                返回工作区列表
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
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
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
            <p className="text-muted-foreground">您访问的工作区可能已被删除或您没有访问权限。</p>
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
            <Link href="/dashboard/workspaces">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" />
                返回工作区列表
              </Button>
            </Link>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold">{workspace.name}</h1>
                <Badge 
                  className={getRoleColor(workspace.userRole!)}
                  variant="secondary"
                >
                  <span className="flex items-center gap-1">
                    {getRoleIcon(workspace.userRole!)}
                    {getRoleLabel(workspace.userRole!)}
                  </span>
                </Badge>
              </div>
              {workspace.description && (
                <p className="text-muted-foreground">{workspace.description}</p>
              )}
            </div>
            {canManageWorkspace && (
              <Link href={`/dashboard/workspaces/${workspaceId}/settings`}>
                <Button variant="outline">
                  <Settings className="h-4 w-4 mr-2" />
                  工作区设置
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">概览</TabsTrigger>
            <TabsTrigger value="members">成员 ({workspace.members.length})</TabsTrigger>
            <TabsTrigger value="boards">看板 ({workspace.boards.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">成员数量</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{workspace.members.length}</div>
                  <p className="text-xs text-muted-foreground">
                    包括所有角色的成员
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">看板数量</CardTitle>
                  <FolderKanban className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{workspace.boards.length}</div>
                  <p className="text-xs text-muted-foreground">
                    活跃的项目看板
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">创建时间</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatDistanceToNow(new Date(workspace.createdAt), { 
                      addSuffix: true,
                      locale: zhCN 
                    })}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    工作区创建于此时
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity Placeholder */}
            <Card>
              <CardHeader>
                <CardTitle>最近活动</CardTitle>
                <CardDescription>工作区内的最新动态</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <FolderKanban className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>暂无活动记录</p>
                  <p className="text-sm">成员的操作记录将在此处显示</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="members" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">工作区成员</h3>
                <p className="text-sm text-muted-foreground">
                  管理工作区的成员和权限
                </p>
              </div>
              {canManageWorkspace && (
                <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      邀请成员
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>邀请新成员</DialogTitle>
                    </DialogHeader>
                    <InviteMemberForm 
                      workspaceId={workspaceId} 
                      onSuccess={handleInviteSuccess} 
                    />
                  </DialogContent>
                </Dialog>
              )}
            </div>

            <div className="grid gap-4">
              {workspace.members.map((member) => (
                <Card key={member.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={member.user.avatar} />
                          <AvatarFallback>
                            {member.user.username.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{member.user.username}</p>
                          <p className="text-sm text-muted-foreground">
                            {member.user.email}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            加入于 {formatDistanceToNow(new Date(member.joinedAt), { 
                              addSuffix: true,
                              locale: zhCN 
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge 
                          className={getRoleColor(member.role)}
                          variant="secondary"
                        >
                          <span className="flex items-center gap-1">
                            {getRoleIcon(member.role)}
                            {getRoleLabel(member.role)}
                          </span>
                        </Badge>
                        {canManageWorkspace && member.role !== WorkspaceRole.OWNER && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuItem 
                                onClick={() => handleMemberAction(member, 'changeRole')}
                              >
                                <Edit3 className="h-4 w-4 mr-2" />
                                更改角色
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                onClick={() => handleMemberAction(member, 'remove')}
                                className="text-red-600 focus:text-red-600"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                移除成员
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="boards" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">项目看板</h3>
                <p className="text-sm text-muted-foreground">
                  工作区内的所有项目看板
                </p>
              </div>
              <Dialog open={createBoardDialogOpen} onOpenChange={setCreateBoardDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    创建看板
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>创建新看板</DialogTitle>
                  </DialogHeader>
                  <CreateBoardForm
                    workspaceId={workspaceId}
                    onSuccess={handleCreateBoardSuccess}
                    onCancel={() => setCreateBoardDialogOpen(false)}
                  />
                </DialogContent>
              </Dialog>
            </div>

            {workspace.boards.length === 0 ? (
              <Card>
                <CardContent className="p-8">
                  <div className="text-center">
                    <FolderKanban className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <h3 className="text-lg font-semibold mb-2">还没有看板</h3>
                    <p className="text-muted-foreground mb-4">
                      创建您的第一个项目看板开始管理任务
                    </p>
                    <Dialog open={createBoardDialogOpen} onOpenChange={setCreateBoardDialogOpen}>
                      <DialogTrigger asChild>
                        <Button>
                          <Plus className="h-4 w-4 mr-2" />
                          创建看板
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>创建新看板</DialogTitle>
                        </DialogHeader>
                        <CreateBoardForm
                          workspaceId={workspaceId}
                          onSuccess={handleCreateBoardSuccess}
                          onCancel={() => setCreateBoardDialogOpen(false)}
                        />
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {workspace.boards.map((board) => (
                  <Card key={board.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <CardTitle className="text-base">{board.name}</CardTitle>
                      {board.description && (
                        <CardDescription>{board.description}</CardDescription>
                      )}
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                        <span>
                          创建于 {formatDistanceToNow(new Date(board.createdAt), { 
                            addSuffix: true,
                            locale: zhCN 
                          })}
                        </span>
                      </div>
                      <Link href={`/dashboard/boards/${board.id}`}>
                        <Button variant="outline" size="sm" className="w-full">
                          打开看板
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* 更改角色对话框 */}
      <Dialog open={changeRoleDialogOpen} onOpenChange={setChangeRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>更改成员角色</DialogTitle>
            <DialogDescription>
              更改 <strong>{selectedMember?.user.username}</strong> 在工作区中的角色
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">选择新角色</label>
              <Select value={newRole} onValueChange={(value) => setNewRole(value as WorkspaceRole)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={WorkspaceRole.MEMBER}>
                    <div className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4" />
                      <span>成员 - 可以管理看板和内容</span>
                    </div>
                  </SelectItem>
                  <SelectItem value={WorkspaceRole.VIEWER}>
                    <div className="flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      <span>观察者 - 只能查看内容</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="text-sm text-muted-foreground">
              当前角色: <strong>{getRoleLabel(selectedMember?.role || WorkspaceRole.MEMBER)}</strong>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setChangeRoleDialogOpen(false)}
              disabled={isUpdatingMember}
            >
              取消
            </Button>
            <Button
              onClick={handleChangeRole}
              disabled={isUpdatingMember || newRole === selectedMember?.role}
            >
              {isUpdatingMember ? '更新中...' : '确认更改'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 移除成员确认对话框 */}
      <Dialog open={removeMemberDialogOpen} onOpenChange={setRemoveMemberDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              移除成员
            </DialogTitle>
            <DialogDescription>
              确定要将 <strong>{selectedMember?.user.username}</strong> 从工作区中移除吗？
              <br />
              <span className="text-red-600">
                此操作将移除该成员对工作区的所有访问权限，且无法撤销。
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRemoveMemberDialogOpen(false)}
              disabled={isUpdatingMember}
            >
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={handleRemoveMember}
              disabled={isUpdatingMember}
            >
              {isUpdatingMember ? '移除中...' : '确认移除'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
