'use client';

import { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { boardService } from '@/lib/api/board';
import { List, Card as BoardCard } from '@zenban/shared-types';
import { CreateCardForm } from './create-card-form';
import { SortableList } from './sortable-list';
import { SortableCard } from './sortable-card';
import { toast } from 'sonner';
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  DragOverlay,
  pointerWithin,
  rectIntersection
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  restrictToVerticalAxis,
  restrictToHorizontalAxis,
} from '@dnd-kit/modifiers';

interface KanbanBoardProps {
  boardId: string;
  lists: List[];
  canEdit: boolean;
  onUpdate: () => void;
  onCreateList?: () => void;
}

export function KanbanBoard({ boardId, lists, canEdit, onUpdate, onCreateList }: KanbanBoardProps) {
  const [boardLists, setBoardLists] = useState<List[]>([]);
  const [createCardDialogOpen, setCreateCardDialogOpen] = useState(false);
  const [selectedListId, setSelectedListId] = useState<string>('');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeCard, setActiveCard] = useState<BoardCard | null>(null);
  const [activeList, setActiveList] = useState<List | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    // 加载每个列表的卡片数据
    const loadListsWithCards = async () => {
      try {
        const listsWithCards = await Promise.all(
          lists.map(async (list) => {
            try {
              const response = await boardService.getCardsByList(list.id, { 
                limit: 100,
                sortBy: 'order',
                sortOrder: 'asc'
              });
              return {
                ...list,
                cards: response.data
              };
            } catch (error) {
              console.error(`加载列表 ${list.id} 的卡片失败:`, error);
              return {
                ...list,
                cards: []
              };
            }
          })
        );
        setBoardLists(listsWithCards);
      } catch (error) {
        console.error('加载列表数据失败:', error);
        setBoardLists(lists.map(list => ({ ...list, cards: [] })));
      }
    };

    if (lists.length > 0) {
      loadListsWithCards();
    } else {
      setBoardLists([]);
    }
  }, [lists]);

  const handleCreateCard = (listId: string) => {
    setSelectedListId(listId);
    setCreateCardDialogOpen(true);
  };

  const handleCreateCardSuccess = () => {
    setCreateCardDialogOpen(false);
    onUpdate();
    toast.success('卡片创建成功');
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
    
    const { active } = event;
    const { data } = active;
    
    if (data?.current?.type === 'card') {
      setActiveCard(data.current.card);
    } else if (data?.current?.type === 'list') {
      setActiveList(data.current.list);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    // 只处理卡片的跨列表拖拽预览，同列表内拖拽不需要预览
    const activeData = active.data?.current;
    if (activeData?.type !== 'card') return;

    const activeCard = findCardById(activeId);
    const overCard = findCardById(overId);
    
    if (!activeCard) {
      console.warn(`拖拽中未找到活动卡片: ${activeId}`);
      return;
    }

    const activeListId = activeCard.listId;
    
    // 确定目标列表ID
    let overListId: string;
    const overData = over.data?.current;
    
    if (overCard) {
      overListId = overCard.listId;
    } else if (overData?.type === 'list') {
      overListId = overId;
    } else {
      const targetList = boardLists.find(list => list.id === overId);
      overListId = targetList ? overId : activeListId;
    }

    // 只对跨列表移动进行UI预览
    if (activeListId !== overListId) {
      setBoardLists((lists) => {
        const activelist = lists.find(list => list.id === activeListId);
        const overList = lists.find(list => list.id === overListId);

        if (!activelist || !overList) return lists;

        const activeCards = [...(activelist.cards || [])];
        const activeIndex = activeCards.findIndex(card => card.id === activeId);
        
        if (activeIndex === -1) return lists;

        const [movedCard] = activeCards.splice(activeIndex, 1);
        if (!movedCard) return lists;

        const overCards = [...(overList.cards || [])];
        const overIndex = overCard ? overCards.findIndex(card => card.id === overId) : overCards.length;
        
        const updatedCard = { ...movedCard, listId: overListId };
        overCards.splice(overIndex >= 0 ? overIndex : overCards.length, 0, updatedCard);

        return lists.map(list => {
          if (list.id === activeListId) {
            return { ...list, cards: activeCards };
          }
          if (list.id === overListId) {
            return { ...list, cards: overCards };
          }
          return list;
        });
      });
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    
    setActiveId(null);
    setActiveCard(null);
    setActiveList(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    const activeData = active.data?.current;
    const overData = over.data?.current;

    try {
      // 处理列表拖拽排序
      if (activeData?.type === 'list') {
        const activeIndex = boardLists.findIndex(list => list.id === activeId);
        const overIndex = boardLists.findIndex(list => list.id === overId);

        if (activeIndex !== -1 && overIndex !== -1 && activeIndex !== overIndex) {
          console.log(`重排序列表: 从位置 ${activeIndex} 移动到 ${overIndex}`);
          
          // 先乐观更新UI
          const newLists = arrayMove(boardLists, activeIndex, overIndex);
          setBoardLists(newLists);

          try {
            // 调用API更新排序
            const reorderData = {
              lists: newLists.map((list, index) => ({
                id: list.id,
                order: index + 1
              }))
            };

            await boardService.reorderLists(boardId, reorderData);
            console.log('列表重排序API调用成功');
            toast.success('列表重排序成功');
          } catch (apiError) {
            console.error('列表重排序API调用失败:', apiError);
            
            // API失败时回滚UI状态
            const originalLists = arrayMove(newLists, overIndex, activeIndex);
            setBoardLists(originalLists);
            
            toast.error('列表重排序失败');
            throw apiError;
          }
        }
        return;
      }

      // 处理卡片拖拽
      if (activeData?.type === 'card') {
        const activeCard = activeData.card;
        const activeListId = activeCard.listId;

        // 确定目标列表
        let overListId: string;
        if (overData?.type === 'list') {
          overListId = overId;
        } else if (overData?.type === 'card') {
          overListId = overData.card.listId;
        } else {
          // 可能是拖到了列表容器上
          const targetList = boardLists.find(list => 
            list.cards?.some(card => card.id === overId)
          );
          overListId = targetList?.id || activeListId;
        }

        // 计算目标位置
        let targetOrder: number;
        if (activeListId === overListId) {
          // 同列表内排序 - 计算新的order
          const list = boardLists.find(l => l.id === activeListId);
          if (!list || !list.cards) {
            console.warn(`排序时未找到列表: ${activeListId}`);
            return;
          }

          const cards = list.cards;
          const activeIndex = cards.findIndex(card => card.id === activeId);
          
          if (activeIndex === -1) {
            console.warn(`排序时未找到卡片: ${activeId}`);
            return;
          }

          if (overData?.type === 'card') {
            const overIndex = cards.findIndex(card => card.id === overId);
            if (overIndex !== -1) {
              // 拖到另一张卡片上，使用目标卡片的order
              targetOrder = cards[overIndex].order;
              // 如果向下拖拽，order需要+1
              if (overIndex > activeIndex) {
                targetOrder += 1;
              }
            } else {
              targetOrder = cards[cards.length - 1]?.order + 1 || 1;
            }
          } else {
            // 拖到列表末尾
            targetOrder = cards[cards.length - 1]?.order + 1 || 1;
          }
        } else {
          // 跨列表移动 - 计算目标列表中的order
          if (overData?.type === 'card') {
            targetOrder = overData.card.order;
          } else {
            // 拖到目标列表末尾
            const targetList = boardLists.find(l => l.id === overListId);
            const targetCards = targetList?.cards || [];
            targetOrder = targetCards[targetCards.length - 1]?.order + 1 || 1;
          }
        }

        console.log(`移动卡片: ${activeId} 从列表 ${activeListId} 到 ${overListId}, order: ${targetOrder}`);

        // 先乐观更新UI
        if (activeListId === overListId) {
          // 同列表内排序的UI更新
          setBoardLists((lists) => {
            const list = lists.find(l => l.id === activeListId);
            if (!list || !list.cards) return lists;

            const cards = list.cards;
            const activeIndex = cards.findIndex(card => card.id === activeId);
            let overIndex: number;
            
            if (overData?.type === 'card') {
              overIndex = cards.findIndex(card => card.id === overId);
              if (overIndex === -1) overIndex = cards.length;
            } else {
              overIndex = cards.length;
            }

            const newCards = arrayMove(cards, activeIndex, overIndex);
            return lists.map(l => 
              l.id === activeListId ? { ...l, cards: newCards } : l
            );
          });
        }

        // 调用API保存到后端（同列表和跨列表都需要调用）
        try {
          await boardService.moveCard(activeId, {
            targetListId: overListId,
            targetOrder
          });
          
          // API成功后重新加载数据确保同步
          if (activeListId !== overListId) {
            // 跨列表移动需要重新加载完整数据
            onUpdate();
          }
          
          console.log(`卡片移动API调用成功: ${activeId}`);
        } catch (apiError) {
          console.error('移动卡片API调用失败:', apiError);
          
          // API失败时回滚UI状态
          if (activeListId === overListId) {
            // 同列表移动失败，回滚UI
            setBoardLists((lists) => {
              const list = lists.find(l => l.id === activeListId);
              if (!list || !list.cards) return lists;
              
              // 重新按原始order排序
              const sortedCards = [...list.cards].sort((a, b) => a.order - b.order);
              return lists.map(l => 
                l.id === activeListId ? { ...l, cards: sortedCards } : l
              );
            });
          } else {
            // 跨列表移动失败，重新加载数据
            onUpdate();
          }
          
          throw apiError; // 重新抛出错误以触发toast错误提示
        }

        // 只有API调用成功才显示成功提示
        toast.success('卡片移动成功');
      }
    } catch (error) {
      console.error('拖拽操作失败:', error);
      toast.error('操作失败');
      onUpdate(); // 恢复原始状态
    }
  };

  const findCardById = (cardId: string): BoardCard | null => {
    for (const list of boardLists) {
      if (!list.cards) continue;
      const card = list.cards.find(card => card.id === cardId);
      if (card) return card;
    }
    // 如果没找到，记录调试信息
    console.debug(`未找到卡片 ${cardId}，当前列表数量: ${boardLists.length}`);
    return null;
  };

  if (boardLists.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center max-w-md">
          <div className="mb-6">
            <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
              <Plus className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">开始创建列表</h3>
            <p className="text-muted-foreground mb-6">
              列表是组织任务的基础。创建您的第一个列表，比如"待办事项"、"进行中"或"已完成"。
            </p>
          </div>
          {canEdit && onCreateList ? (
            <Button onClick={onCreateList} size="lg" className="mb-4">
              <Plus className="h-4 w-4 mr-2" />
              创建第一个列表
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground">
              您没有权限创建列表
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-6 overflow-x-auto pb-6">
          <SortableContext items={boardLists.map(list => list.id)} strategy={horizontalListSortingStrategy}>
            {boardLists.map((list) => (
              <SortableList
                key={list.id}
                list={list}
                canEdit={canEdit}
                onUpdate={onUpdate}
                onCreateCard={() => handleCreateCard(list.id)}
                boardId={boardId}
              />
            ))}
          </SortableContext>
          
          {/* 添加列表按钮 */}
          {canEdit && onCreateList && (
            <div className="flex-shrink-0 w-80">
              <div className="bg-muted/30 border-2 border-dashed border-muted-foreground/20 rounded-lg p-4 h-fit">
                <Button
                  variant="ghost"
                  onClick={onCreateList}
                  className="w-full h-auto flex-col gap-2 text-muted-foreground hover:text-foreground hover:bg-muted/50"
                >
                  <Plus className="h-6 w-6" />
                  <span>添加列表</span>
                </Button>
              </div>
            </div>
          )}
        </div>

        <DragOverlay>
          {activeCard ? (
            <SortableCard card={activeCard} canEdit={canEdit} boardId={boardId} onUpdate={onUpdate} isDragOverlay />
          ) : activeList ? (
            <SortableList list={activeList} canEdit={canEdit} onUpdate={onUpdate} onCreateCard={() => {}} boardId={boardId} isDragOverlay />
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* 创建卡片对话框 */}
      <Dialog open={createCardDialogOpen} onOpenChange={setCreateCardDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>创建新卡片</DialogTitle>
          </DialogHeader>
          <CreateCardForm
            listId={selectedListId}
            boardId={boardId}
            onSuccess={handleCreateCardSuccess}
            onCancel={() => setCreateCardDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

