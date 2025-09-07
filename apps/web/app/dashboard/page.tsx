'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, Users, FolderKanban, ClipboardList, LogOut } from 'lucide-react';
import { workspaceService } from '@/lib/api/workspace';
import { authService } from '@/lib/api/auth';
import { Workspace } from '@zenban/shared-types';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function DashboardPage() {
  const router = useRouter();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // 获取用户信息
      const storedUser = authService.getStoredUser();
      setUser(storedUser);

      // 获取工作区列表
      const response = await workspaceService.getWorkspaces({ limit: 5 });
      setWorkspaces(response.data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // 检查用户是否登录
    if (!authService.isAuthenticated()) {
      router.push('/auth/login');
      return;
    }
    
    loadDashboardData();
  }, []);

  const handleLogout = () => {
    authService.logout();
    toast.success('已退出登录');
    router.push('/auth/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <LayoutDashboard className="h-6 w-6" />
                <h1 className="text-xl font-bold">仪表板</h1>
              </div>
              <div className="h-10 w-20 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        </header>
        <main className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
              ))}
            </div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <LayoutDashboard className="h-6 w-6" />
              <h1 className="text-xl font-bold">仪表板</h1>
            </div>
            <div className="flex items-center gap-4">
              {user && (
                <span className="text-sm text-muted-foreground">
                  欢迎，{user.username}
                </span>
              )}
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                退出登录
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight mb-2">
            欢迎使用看板管理系统
          </h2>
          <p className="text-muted-foreground">
            选择一个功能开始管理您的项目和团队
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link href="/dashboard/workspaces">
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  工作区
                </CardTitle>
                <FolderKanban className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{workspaces.length}</div>
                <CardDescription>
                  管理您的工作区
                </CardDescription>
              </CardContent>
            </Card>
          </Link>

          <Link href="/dashboard/boards">
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  看板
                </CardTitle>
                <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {workspaces.reduce((total, workspace) => total + (workspace._count?.boards || 0), 0)}
                </div>
                <CardDescription>
                  查看您的看板
                </CardDescription>
              </CardContent>
            </Card>
          </Link>

          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                任务
              </CardTitle>
              <ClipboardList className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <CardDescription>
                分配给您的任务
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                团队成员
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {workspaces.reduce((total, workspace) => total + (workspace._count?.members || 0), 0)}
              </div>
              <CardDescription>
                团队协作
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* Recent Workspaces */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>最近的工作区</CardTitle>
              <CardDescription>
                您参与的工作区
              </CardDescription>
            </CardHeader>
            <CardContent>
              {workspaces.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FolderKanban className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>还没有工作区</p>
                  <p className="text-sm mb-4">创建您的第一个工作区开始协作</p>
                  <Link href="/dashboard/workspaces">
                    <Button>
                      <FolderKanban className="h-4 w-4 mr-2" />
                      创建工作区
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {workspaces.slice(0, 5).map((workspace) => (
                    <Link 
                      key={workspace.id} 
                      href={`/dashboard/workspaces/${workspace.id}`}
                    >
                      <div className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors cursor-pointer">
                        <div>
                          <p className="font-medium">{workspace.name}</p>
                          {workspace.description && (
                            <p className="text-sm text-muted-foreground">
                              {workspace.description}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Users className="h-4 w-4" />
                          <span>{workspace._count?.members || 0}</span>
                          <FolderKanban className="h-4 w-4 ml-2" />
                          <span>{workspace._count?.boards || 0}</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                  {workspaces.length > 5 && (
                    <Link href="/dashboard/workspaces">
                      <Button variant="ghost" className="w-full">
                        查看所有工作区
                      </Button>
                    </Link>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>最近活动</CardTitle>
              <CardDescription>
                您最近的项目活动记录
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <LayoutDashboard className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>暂无活动记录</p>
                <p className="text-sm">开始创建工作区和看板来查看活动</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}