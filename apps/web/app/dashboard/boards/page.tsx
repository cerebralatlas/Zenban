'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  ArrowLeft, 
  FolderKanban,
  Users,
  Calendar,
  MoreHorizontal
} from 'lucide-react';
import { workspaceService } from '@/lib/api/workspace';
import { boardService } from '@/lib/api/board';
import { Workspace, WorkspaceRole, Board, BoardRole, UserBoardRole } from '@zenban/shared-types';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface BoardWithWorkspace extends Board {
  workspace?: {
    id: string;
    name: string;
    slug: string;
  };
}

export default function BoardsPage() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [boards, setBoards] = useState<BoardWithWorkspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      
      // 先获取用户的所有工作区
      const workspaceResponse = await workspaceService.getWorkspaces();
      setWorkspaces(workspaceResponse.data);

      // 获取每个工作区的看板
      const allBoards: BoardWithWorkspace[] = [];
      for (const workspace of workspaceResponse.data) {
        try {
          const boardResponse = await boardService.getBoardsByWorkspace(workspace.id, {
            search: searchQuery || undefined,
            limit: 50,
          });
          const boardsWithWorkspace = boardResponse.data.map(board => ({
            ...board,
            workspace: {
              id: workspace.id,
              name: workspace.name,
              slug: workspace.slug
            }
          }));
          allBoards.push(...boardsWithWorkspace);
        } catch (error) {
          console.error(`加载工作区 ${workspace.name} 的看板失败:`, error);
        }
      }
      
      setBoards(allBoards);
    } catch (error) {
      console.error('Failed to load data:', error);
      toast.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [searchQuery]);

  const getRoleColor = (role: UserBoardRole) => {
    switch (role) {
      case 'OWNER':
      case BoardRole.ADMIN:
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case BoardRole.MEMBER:
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case BoardRole.VIEWER:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getRoleLabel = (role: UserBoardRole) => {
    switch (role) {
      case 'OWNER':
        return '所有者';
      case BoardRole.ADMIN:
        return '管理员';
      case BoardRole.MEMBER:
        return '成员';
      case BoardRole.VIEWER:
        return '观察者';
      default:
        return '未知';
    }
  };

  const filteredBoards = boards.filter(board =>
    searchQuery === '' || 
    board.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    board.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    board.workspace?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
              <h1 className="text-2xl font-bold">所有看板</h1>
              <p className="text-muted-foreground">浏览您参与的所有项目看板</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="搜索看板或工作区..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Boards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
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
        ) : filteredBoards.length === 0 ? (
          <div className="text-center py-12">
            <FolderKanban className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              {searchQuery ? '未找到匹配的看板' : '还没有看板'}
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery 
                ? '尝试使用不同的搜索词或查看您的工作区' 
                : '加入一些工作区或创建新的看板开始管理项目'
              }
            </p>
            <Link href="/dashboard/workspaces">
              <Button>
                <FolderKanban className="h-4 w-4 mr-2" />
                浏览工作区
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBoards.map((board) => (
              <Card key={board.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-base truncate">{board.name}</CardTitle>
                    {board.workspace && (
                      <CardDescription className="text-xs truncate">
                        {board.workspace.name}
                      </CardDescription>
                    )}
                    {board.description && (
                      <CardDescription className="text-xs mt-1 line-clamp-2">
                        {board.description}
                      </CardDescription>
                    )}
                  </div>
                  <Badge 
                    className={`ml-2 flex-shrink-0 ${getRoleColor(board.userRole!)}`}
                    variant="secondary"
                  >
                    {getRoleLabel(board.userRole!)}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        <span>{board._count?.members || 0}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <FolderKanban className="h-4 w-4" />
                        <span>{board._count?.lists || 0}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span className="text-xs">
                        {formatDistanceToNow(new Date(board.updatedAt), { 
                          addSuffix: true,
                          locale: zhCN 
                        })}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Link href={`/dashboard/boards/${board.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        打开看板
                      </Button>
                    </Link>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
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
