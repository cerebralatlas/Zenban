'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Search, 
  Plus, 
  Users, 
  FolderKanban, 
  Settings,
  MoreHorizontal,
  ArrowLeft
} from 'lucide-react';
import { workspaceService } from '@/lib/api/workspace';
import { Workspace, WorkspaceRole } from '@zenban/shared-types';
import { CreateWorkspaceForm } from '@/components/workspace/create-workspace-form';
import { toast } from 'sonner';

export default function WorkspacesPage() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const loadWorkspaces = async () => {
    try {
      setLoading(true);
      const response = await workspaceService.getWorkspaces({
        search: searchQuery || undefined,
        limit: 20,
      });
      setWorkspaces(response.data);
    } catch (error) {
      console.error('Failed to load workspaces:', error);
      toast.error('加载工作区列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspaces();
  }, [searchQuery]);

  const handleCreateSuccess = (newWorkspace: Workspace) => {
    setWorkspaces([newWorkspace, ...workspaces]);
    setCreateDialogOpen(false);
    toast.success('工作区创建成功');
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

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" />
                返回仪表板
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">工作区</h1>
              <p className="text-muted-foreground">管理您的工作区和团队协作</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {/* Actions Bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="搜索工作区..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                创建工作区
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>创建新工作区</DialogTitle>
              </DialogHeader>
              <CreateWorkspaceForm onSuccess={handleCreateSuccess} />
            </DialogContent>
          </Dialog>
        </div>

        {/* Workspaces Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2 mt-2"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3 mt-1"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : workspaces.length === 0 ? (
          <div className="text-center py-12">
            <FolderKanban className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">还没有工作区</h3>
            <p className="text-muted-foreground mb-4">
              创建您的第一个工作区开始团队协作
            </p>
            <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  创建工作区
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>创建新工作区</DialogTitle>
                </DialogHeader>
                <CreateWorkspaceForm onSuccess={handleCreateSuccess} />
              </DialogContent>
            </Dialog>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workspaces.map((workspace) => (
              <Card key={workspace.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                  <div className="flex-1">
                    <CardTitle className="text-base">{workspace.name}</CardTitle>
                    {workspace.description && (
                      <CardDescription className="mt-1">
                        {workspace.description}
                      </CardDescription>
                    )}
                  </div>
                  <Badge 
                    className={`ml-2 ${getRoleColor(workspace.userRole!)}`}
                    variant="secondary"
                  >
                    {getRoleLabel(workspace.userRole!)}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        <span>{workspace._count?.members || 0}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <FolderKanban className="h-4 w-4" />
                        <span>{workspace._count?.boards || 0}</span>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="flex gap-2">
                    <Link href={`/dashboard/workspaces/${workspace.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        查看详情
                      </Button>
                    </Link>
                    {workspace.userRole === WorkspaceRole.OWNER && (
                      <Link href={`/dashboard/workspaces/${workspace.id}/settings`}>
                        <Button variant="ghost" size="sm">
                          <Settings className="h-4 w-4" />
                        </Button>
                      </Link>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
