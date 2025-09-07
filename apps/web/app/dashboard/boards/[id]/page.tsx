'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  ArrowLeft, 
  Settings,
  Plus,
  MoreHorizontal,
  Users,
  Crown,
  UserCheck,
  Eye,
} from 'lucide-react';
import { boardService } from '@/lib/api/board';
import { BoardWithDetails, BoardRole, UserBoardRole, List, Card as BoardCard } from '@zenban/shared-types';
import { toast } from 'sonner';
import { KanbanBoard } from '@/components/board/kanban-board';
import { CreateListForm } from '@/components/board/create-list-form';
import { BoardSettings } from '@/components/board/board-settings';

export default function BoardDetailPage() {
  const params = useParams();
  const router = useRouter();
  const boardId = params.id as string;
  
  const [board, setBoard] = useState<BoardWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [createListDialogOpen, setCreateListDialogOpen] = useState(false);

  const loadBoard = async () => {
    try {
      setLoading(true);
      const response = await boardService.getBoard(boardId);
      setBoard(response.board);
    } catch (error: any) {
      console.error('Failed to load board:', error);
      toast.error('加载看板失败');
      // 如果是权限问题，可能需要重定向
      if (error.message?.includes('403') || error.message?.includes('404')) {
        router.push('/dashboard/workspaces');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (boardId) {
      loadBoard();
    }
  }, [boardId]);

  const handleCreateListSuccess = () => {
    setCreateListDialogOpen(false);
    loadBoard(); // 重新加载数据
    toast.success('列表创建成功');
  };

  const getRoleIcon = (role: UserBoardRole) => {
    switch (role) {
      case 'OWNER':
      case BoardRole.ADMIN:
        return <Crown className="h-4 w-4" />;
      case BoardRole.MEMBER:
        return <UserCheck className="h-4 w-4" />;
      case BoardRole.VIEWER:
        return <Eye className="h-4 w-4" />;
      default:
        return null;
    }
  };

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

  const canManageBoard = board && (
    board.userRole === 'OWNER' || 
    board.userRole === BoardRole.ADMIN
  );

  const canEditBoard = board && (
    board.userRole === 'OWNER' ||
    board.userRole === BoardRole.ADMIN ||
    board.userRole === BoardRole.MEMBER
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-white dark:bg-gray-950 sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" disabled>
                <ArrowLeft className="h-4 w-4" />
                返回工作区
              </Button>
              <div className="flex-1">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-32 mt-1" />
              </div>
            </div>
          </div>
        </header>
        <main className="container mx-auto px-4 py-6">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="h-4 w-20" />
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {Array.from({ length: 3 }).map((_, j) => (
                      <Skeleton key={j} className="h-16 w-full" />
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!board) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-white dark:bg-gray-950 sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Link href="/dashboard/workspaces">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4" />
                  返回工作区
                </Button>
              </Link>
            </div>
          </div>
        </header>
        <main className="container mx-auto px-4 py-6">
          <div className="text-center py-12">
            <h3 className="text-lg font-semibold mb-2">看板不存在</h3>
            <p className="text-muted-foreground">您访问的看板可能已被删除或您没有访问权限。</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white dark:bg-gray-950 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href={`/dashboard/workspaces/${board.workspaceId}`}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" />
                返回工作区
              </Button>
            </Link>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold truncate">{board.name}</h1>
                <Badge 
                  className={getRoleColor(board.userRole!)}
                  variant="secondary"
                >
                  <span className="flex items-center gap-1">
                    {getRoleIcon(board.userRole!)}
                    {getRoleLabel(board.userRole!)}
                  </span>
                </Badge>
              </div>
              {board.description && (
                <p className="text-muted-foreground truncate">{board.description}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm">
                <Users className="h-4 w-4" />
                <span className="ml-1">{board.allMembers?.length || 0}</span>
              </Button>
              <BoardSettings
                board={board}
                canManage={!!canManageBoard}
                onUpdate={loadBoard}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <h2 className="text-lg font-semibold">看板视图</h2>
              <Badge variant="outline">
                {board.lists?.length || 0} 个列表
              </Badge>
              {!canEditBoard && (
                <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                  <Eye className="h-3 w-3 mr-1" />
                  只读模式
                </Badge>
              )}
            </div>
            {!!canEditBoard && (
              <Dialog open={createListDialogOpen} onOpenChange={setCreateListDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    添加列表
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>创建新列表</DialogTitle>
                  </DialogHeader>
                  <CreateListForm
                    boardId={boardId}
                    onSuccess={handleCreateListSuccess}
                    onCancel={() => setCreateListDialogOpen(false)}
                  />
                </DialogContent>
              </Dialog>
            )}
          </div>

          <KanbanBoard
            boardId={boardId}
            lists={board.lists || []}
            canEdit={!!canEditBoard}
            onUpdate={loadBoard}
            onCreateList={() => setCreateListDialogOpen(true)}
          />
        </div>
      </main>
    </div>
  );
}
